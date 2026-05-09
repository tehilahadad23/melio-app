import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { FORUM_GROUPS, getPosts, addPost, likePost, reportPost, addComment, getComments, moderateContent } from '../services/forumService'
import Navbar from '../components/Navbar'

const ADJECTIVES = ['ורדרד', 'כחול', 'ירוק', 'זהוב', 'סגול', 'כסוף', 'כתום', 'ורוד', 'תכלת', 'אדמוני']
const NOUNS = ['פרפר', 'ציפור', 'כוכב', 'ענן', 'פרח', 'גל', 'ירח', 'שמש', 'רוח', 'נהר']

const getAnonymousName = (userId, groupId) => {
  const seed = userId.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
  const groupSeed = groupId.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
  const adj = ADJECTIVES[(seed + groupSeed) % ADJECTIVES.length]
  const noun = NOUNS[(seed * 3 + groupSeed) % NOUNS.length]
  return `${noun} ${adj}`
}

const getAvatarColor = (userId) => {
  const colors = ['#A89582', '#8f7d6d', '#b8a898', '#c4b4a4', '#7a6b5d', '#9a8878']
  const seed = userId.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
  return colors[seed % colors.length]
}

const timeAgo = (iso) => {
  const diff = Date.now() - new Date(iso).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1) return 'עכשיו'
  if (m < 60) return `לפני ${m} דק'`
  const h = Math.floor(m / 60)
  if (h < 24) return `לפני ${h} שע'`
  return `לפני ${Math.floor(h / 24)} ימים`
}

function PostCard({ post, currentUserId, groupId, onLike, onReport }) {
  const [showComments, setShowComments] = useState(false)
  const [comments, setComments] = useState([])
  const [newComment, setNewComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [reported, setReported] = useState(false)
  const commentsEndRef = useRef(null)

  const isMine = post.userId === currentUserId
  const alreadyLiked = (post.likedBy || []).includes(currentUserId)
  const authorName = getAnonymousName(post.userId, groupId)
  const avatarColor = getAvatarColor(post.userId)

  const loadComments = async () => {
    const c = await getComments(post.id)
    setComments(c)
    setShowComments(true)
  }

  const hideComments = () => setShowComments(false)

  const handleComment = async () => {
    if (!newComment.trim()) return
    setSubmitting(true)
    const check = await moderateContent(newComment)
    if (!check.safe) {
      alert('התגובה לא עברה בדיקת תוכן. ' + (check.reason || ''))
      setSubmitting(false)
      return
    }
    await addComment(currentUserId, post.id, newComment.trim())
    const c = await getComments(post.id)
    setComments(c)
    setNewComment('')
    setSubmitting(false)
    setTimeout(() => commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
  }

  const handleReport = async () => {
    if (reported) return
    await reportPost(post.id)
    setReported(true)
    onReport(post.id)
  }

  return (
    <div className={`flex flex-col ${isMine ? 'items-end' : 'items-start'} mb-4`}>

      {/* שם דמה */}
      {!isMine && (
        <div className="flex items-center gap-1.5 mb-1 mr-1">
          <div className="w-5 h-5 rounded-full flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0"
            style={{ backgroundColor: avatarColor }}>
            {authorName[0]}
          </div>
          <span className="text-xs text-[#A89582]/70">{authorName}</span>
        </div>
      )}
      {isMine && (
        <span className="text-xs text-[#A89582]/70 mb-1 ml-1">את</span>
      )}

      {/* בועת הודעה */}
      <div className={`max-w-[80%] rounded-2xl px-4 py-3 shadow-sm ${
        isMine
          ? 'bg-[#A89582] text-white rounded-tl-sm'
          : 'bg-white/90 border border-[#CBBBAA] text-[#3A3A3A] rounded-tr-sm'
      }`}>
        <p className="text-sm leading-relaxed whitespace-pre-wrap text-right">{post.content}</p>
        <p className={`text-[10px] mt-1.5 text-right ${isMine ? 'text-white/60' : 'text-[#A89582]/50'}`}>
          {timeAgo(post.createdAt)}
        </p>
      </div>

      {/* פעולות */}
      <div className={`flex items-center gap-3 mt-1.5 ${isMine ? 'ml-1' : 'mr-1'}`}>
        <button onClick={() => onLike(post)}
          className={`text-xs transition-colors ${alreadyLiked ? 'text-[#A89582]' : 'text-[#3A3A3A]/40 hover:text-[#A89582]'}`}>
          ♥ {post.likes || 0}
        </button>
        <button onClick={showComments ? hideComments : loadComments}
          className="text-xs text-[#3A3A3A]/40 hover:text-[#A89582] transition-colors">
          💬 {showComments ? 'הסתר' : 'תגובות'}
        </button>
        {!isMine && !reported && (
          <button onClick={handleReport} className="text-xs text-gray-300 hover:text-red-400 transition-colors">דווח</button>
        )}
      </div>

      {/* תגובות */}
      {showComments && (
        <div className={`w-full max-w-[90%] mt-2 ${isMine ? 'items-end' : 'items-start'}`}>
          <div className="bg-[#F5F1EC]/80 border border-[#CBBBAA]/40 rounded-2xl px-4 py-3">
            {comments.length === 0 && (
              <p className="text-xs text-[#A89582]/50 text-right mb-2">אין תגובות עדיין</p>
            )}
            <div className="flex flex-col gap-2 mb-3">
              {comments.map(c => {
                const cIsMine = c.userId === currentUserId
                const cName = getAnonymousName(c.userId, groupId)
                const cColor = getAvatarColor(c.userId)
                return (
                  <div key={c.id} className={`flex flex-col ${cIsMine ? 'items-end' : 'items-start'}`}>
                    {!cIsMine && (
                      <div className="flex items-center gap-1 mb-0.5">
                        <div className="w-4 h-4 rounded-full flex items-center justify-center text-white text-[9px] font-bold"
                          style={{ backgroundColor: cColor }}>{cName[0]}</div>
                        <span className="text-[10px] text-[#A89582]/60">{cName}</span>
                      </div>
                    )}
                    <div className={`px-3 py-2 rounded-xl text-xs text-right max-w-[90%] ${
                      cIsMine ? 'bg-[#A89582]/20 text-[#3A3A3A]' : 'bg-white/80 border border-[#CBBBAA]/50 text-[#3A3A3A]'
                    }`}>
                      {c.content}
                    </div>
                    <span className="text-[9px] text-[#A89582]/40 mt-0.5">{timeAgo(c.createdAt)}</span>
                  </div>
                )
              })}
              <div ref={commentsEndRef} />
            </div>
            <div className="flex gap-2">
              <input placeholder="תגיבי..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleComment()}
                className="flex-1 border border-[#CBBBAA] rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#A89582] bg-white/60 text-right"
              />
              <button onClick={handleComment} disabled={submitting || !newComment.trim()}
                className="bg-[#A89582] text-white px-3 py-2 rounded-xl text-xs hover:bg-[#8f7d6d] transition-colors disabled:opacity-50">
                {submitting ? '...' : 'שלח'}
              </button>
            </div>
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

        {/* כותרת */}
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

        {/* פוסטים */}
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

        {/* קלט שליחה */}
        <div className="bg-white/85 border border-[#CBBBAA] rounded-2xl px-4 py-3 shadow-sm sticky bottom-4">
          <div className="flex gap-2 items-end">
            <textarea
              placeholder="שתפי משהו אנונימי..."
              value={newPost}
              onChange={(e) => setNewPost(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit() } }}
              rows={2}
              className="flex-1 border border-[#CBBBAA] rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#A89582] bg-white/60 resize-none text-right"
            />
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
