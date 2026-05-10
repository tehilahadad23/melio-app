import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { FORUM_GROUPS, getPosts, addPost, likePost, moderateContent } from '../services/forumService'
import Navbar from '../components/Navbar'
import PostCard, { getAnonymousName } from '../components/forum/PostCard'

function ForumGroupPage() {
  const { groupId } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [posts, setPosts] = useState([])
  const [newPost, setNewPost] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [moderating, setModerating] = useState(false)
  const bottomRef = useRef(null)

  const group = FORUM_GROUPS.find(g => g.id === groupId)
  const myName = getAnonymousName(user.uid, groupId)

  useEffect(() => {
    getPosts(groupId).then(p => setPosts(p.reverse()))
  }, [groupId])

  const handleSubmit = async () => {
    if (!newPost.trim() || submitting) return
    setSubmitting(true)
    setModerating(true)
    const check = await moderateContent(newPost)
    setModerating(false)
    if (!check.safe) {
      alert('הפוסט לא עבר בדיקת תוכן.\n' + (check.reason || 'תוכן לא מתאים'))
      setSubmitting(false)
      return
    }
    await addPost(user.uid, groupId, newPost.trim())
    const updated = await getPosts(groupId)
    setPosts(updated.reverse())
    setNewPost('')
    setSubmitting(false)
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
  }

  const handleLike = async (post) => {
    const ok = await likePost(post.id, post.likes || 0, user.uid, post.likedBy || [])
    if (ok) setPosts(prev => prev.map(p => p.id === post.id
      ? { ...p, likes: (p.likes || 0) + 1, likedBy: [...(p.likedBy || []), user.uid] }
      : p
    ))
  }

  const handleReport = (postId) => setPosts(prev => prev.filter(p => p.id !== postId))

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F5F1EC] to-[#E8DED2]" dir="rtl">
      <Navbar />
      <div className="flex flex-col max-w-2xl mx-auto px-5 pt-6 pb-4">
        <div className="flex items-center gap-2 mb-1 text-sm text-[#A89582]/70">
          <button onClick={() => navigate('/forum')} className="hover:text-[#A89582] transition-colors">קהילה</button>
          <span>/</span>
          <span className="text-[#3A3A3A] font-medium">{group?.label}</span>
        </div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-xl font-bold text-[#3A3A3A]">{group?.icon} {group?.label}</h1>
            <p className="text-xs text-[#A89582]/70 mt-0.5">השם שלך בקבוצה: <strong>{myName}</strong></p>
          </div>
          <span className="text-xs text-[#A89582]/50">{posts.length} פוסטים</span>
        </div>

        <div className="flex-1 overflow-y-auto mb-4 min-h-0">
          {posts.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-3xl mb-3">💬</p>
              <p className="text-[#A89582] font-medium">אין פוסטים עדיין</p>
              <p className="text-sm text-[#3A3A3A]/40 mt-1">היי הראשונה לשתף</p>
            </div>
          ) : (
            posts.map(post => (
              <PostCard key={post.id} post={post} currentUserId={user.uid} groupId={groupId} onLike={handleLike} onReport={handleReport} />
            ))
          )}
          <div ref={bottomRef} />
        </div>

        <div className="bg-white/85 border border-[#CBBBAA] rounded-2xl px-4 py-3 shadow-sm sticky bottom-4">
          <div className="flex gap-2 items-end">
            <textarea placeholder="שתפי משהו אנונימי..." value={newPost}
              onChange={e => setNewPost(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit() } }}
              rows={2}
              className="flex-1 border border-[#CBBBAA] rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#A89582] bg-white/60 resize-none text-right" />
            <button onClick={handleSubmit} disabled={submitting || !newPost.trim()}
              className="bg-gradient-to-r from-[#A89582] to-[#8f7d6d] text-white px-4 py-2 rounded-xl text-sm font-medium hover:shadow-md transition-all disabled:opacity-50 flex-shrink-0">
              {moderating ? '🤖' : submitting ? '...' : 'שלח'}
            </button>
          </div>
          <p className="text-[10px] text-[#A89582]/40 mt-1.5 text-right">הכל אנונימי · Enter לשליחה</p>
        </div>
      </div>
    </div>
  )
}

export default ForumGroupPage
