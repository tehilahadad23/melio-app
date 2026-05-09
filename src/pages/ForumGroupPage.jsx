import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { FORUM_GROUPS, getPosts, addPost, likePost, reportPost, addComment, getComments, moderateContent } from '../services/forumService'
import Navbar from '../components/Navbar'

const timeAgo = (iso) => {
  const diff = Date.now() - new Date(iso).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1) return 'עכשיו'
  if (m < 60) return `לפני ${m} דקות`
  const h = Math.floor(m / 60)
  if (h < 24) return `לפני ${h} שעות`
  const d = Math.floor(h / 24)
  return `לפני ${d} ימים`
}

function PostCard({ post, userId, onLike, onReport }) {
  const [showComments, setShowComments] = useState(false)
  const [comments, setComments] = useState([])
  const [newComment, setNewComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [reported, setReported] = useState(false)
  const alreadyLiked = (post.likedBy || []).includes(userId)

  const loadComments = async () => {
    if (!showComments) {
      const c = await getComments(post.id)
      setComments(c)
    }
    setShowComments(v => !v)
  }

  const handleComment = async () => {
    if (!newComment.trim()) return
    setSubmitting(true)
    const check = await moderateContent(newComment)
    if (!check.safe) {
      alert('התגובה לא עברה את בדיקת התוכן ולא פורסמה. ' + (check.reason || ''))
      setSubmitting(false)
      return
    }
    await addComment(userId, post.id, newComment.trim())
    const c = await getComments(post.id)
    setComments(c)
    setNewComment('')
    setSubmitting(false)
  }

  const handleReport = async () => {
    if (reported) return
    await reportPost(post.id)
    setReported(true)
    onReport(post.id)
  }

  return (
    <div className="bg-white/80 border border-[#CBBBAA] rounded-[20px] px-5 py-4 shadow-sm">
      <p className="text-sm text-[#3A3A3A] leading-relaxed mb-3 text-right whitespace-pre-wrap">{post.content}</p>

      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <button
            onClick={() => onLike(post)}
            className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full transition-all ${
              alreadyLiked ? 'bg-[#A89582]/20 text-[#A89582]' : 'border border-[#CBBBAA] text-[#3A3A3A]/60 hover:bg-[#CBBBAA]/20'
            }`}
          >
            ♥ {post.likes || 0} עזר לי
          </button>
          <button
            onClick={loadComments}
            className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border border-[#CBBBAA] text-[#3A3A3A]/60 hover:bg-[#CBBBAA]/20 transition-all"
          >
            💬 {showComments ? 'הסתר' : 'תגובות'}
          </button>
          {!reported && (
            <button onClick={handleReport} className="text-xs text-gray-300 hover:text-red-400 transition-colors">
              דווח
            </button>
          )}
          {reported && <span className="text-xs text-gray-400">דווח ✓</span>}
        </div>
        <span className="text-xs text-[#A89582]/60">{timeAgo(post.createdAt)}</span>
      </div>

      {showComments && (
        <div className="mt-4 border-t border-[#CBBBAA]/30 pt-4">
          {comments.length === 0 && <p className="text-xs text-[#A89582]/60 text-right mb-3">אין תגובות עדיין</p>}
          <div className="flex flex-col gap-2 mb-3">
            {comments.map(c => (
              <div key={c.id} className="bg-[#F5F1EC] rounded-xl px-4 py-2.5 text-right">
                <p className="text-sm text-[#3A3A3A]">{c.content}</p>
                <p className="text-[10px] text-[#A89582]/60 mt-1">{timeAgo(c.createdAt)}</p>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              placeholder="כתבי תגובה אנונימית..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleComment()}
              className="flex-1 border border-[#CBBBAA] rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#A89582] bg-white/60 text-right"
            />
            <button
              onClick={handleComment}
              disabled={submitting || !newComment.trim()}
              className="bg-[#A89582] text-white px-4 py-2 rounded-xl text-sm hover:bg-[#8f7d6d] transition-colors disabled:opacity-50"
            >
              {submitting ? '...' : 'שלח'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function ForumGroupPage() {
  const { groupId } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [posts, setPosts] = useState([])
  const [newPost, setNewPost] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [moderating, setModerating] = useState(false)

  const group = FORUM_GROUPS.find(g => g.id === groupId)

  useEffect(() => {
    getPosts(groupId).then(setPosts)
  }, [groupId])

  const handleSubmit = async () => {
    if (!newPost.trim() || submitting) return
    setSubmitting(true)
    setModerating(true)

    const check = await moderateContent(newPost)
    setModerating(false)

    if (!check.safe) {
      alert('הפוסט לא עבר את בדיקת התוכן ולא פורסם.\n' + (check.reason || 'תוכן לא מתאים'))
      setSubmitting(false)
      return
    }

    await addPost(user.uid, groupId, newPost.trim())
    const updated = await getPosts(groupId)
    setPosts(updated)
    setNewPost('')
    setSubmitting(false)
  }

  const handleLike = async (post) => {
    const ok = await likePost(post.id, post.likes || 0, user.uid, post.likedBy || [])
    if (ok) {
      setPosts(prev => prev.map(p => p.id === post.id
        ? { ...p, likes: (p.likes || 0) + 1, likedBy: [...(p.likedBy || []), user.uid] }
        : p
      ))
    }
  }

  const handleReport = (postId) => {
    setPosts(prev => prev.filter(p => p.id !== postId))
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F5F1EC] to-[#E8DED2]" dir="rtl">
      <Navbar />
      <div className="flex flex-col items-center px-5 pt-8 pb-20">

        {/* breadcrumb */}
        <div className="flex items-center gap-2 mb-1 text-sm text-[#A89582]/70 w-full max-w-2xl">
          <button onClick={() => navigate('/forum')} className="hover:text-[#A89582] transition-colors">קהילה</button>
          <span>/</span>
          <span className="text-[#3A3A3A] font-medium">{group?.label}</span>
        </div>

        <div className="w-full max-w-2xl mb-6 text-right">
          <h1 className="text-2xl font-bold text-[#3A3A3A]">
            {group?.icon} {group?.label}
          </h1>
          <p className="text-sm text-[#A89582] mt-0.5">{posts.length} פוסטים · כל הפוסטים אנונימיים</p>
        </div>

        {/* טופס פוסט חדש */}
        <div className="w-full max-w-2xl bg-white/80 border border-[#CBBBAA] rounded-[25px] px-6 py-5 mb-8 shadow-sm">
          <p className="text-sm font-medium text-[#3A3A3A] mb-3 text-right">שתפי משהו אנונימי</p>
          <textarea
            placeholder="מה עובר עלייך? שאלה, חוויה, עצה... הכל אנונימי לחלוטין."
            value={newPost}
            onChange={(e) => setNewPost(e.target.value)}
            rows={3}
            className="w-full border border-[#CBBBAA] rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#A89582] bg-white/60 transition-all resize-none text-right mb-3"
          />
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#A89582]/60">
              {moderating ? '🤖 בודק תוכן...' : 'התוכן נבדק אוטומטית לפני פרסום'}
            </span>
            <button
              onClick={handleSubmit}
              disabled={submitting || !newPost.trim()}
              className="bg-gradient-to-r from-[#A89582] to-[#8f7d6d] text-white px-6 py-2 rounded-full text-sm font-medium hover:shadow-md transition-all disabled:opacity-50"
            >
              {submitting ? '...' : 'פרסמי'}
            </button>
          </div>
        </div>

        {/* פוסטים */}
        <div className="w-full max-w-2xl flex flex-col gap-4">
          {posts.length === 0 ? (
            <div className="bg-white/75 border border-[#CBBBAA] rounded-[25px] p-10 text-center">
              <p className="text-3xl mb-3">💬</p>
              <p className="text-[#A89582] font-medium">אין פוסטים עדיין</p>
              <p className="text-sm text-[#3A3A3A]/50 mt-1">היי הראשונה לשתף</p>
            </div>
          ) : (
            posts.map(post => (
              <PostCard key={post.id} post={post} userId={user.uid} onLike={handleLike} onReport={handleReport} />
            ))
          )}
        </div>

      </div>
    </div>
  )
}

export default ForumGroupPage
