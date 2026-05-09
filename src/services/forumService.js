import { collection, addDoc, getDocs, updateDoc, doc, query, where } from "firebase/firestore"
import { db } from "../firebase"

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY

export const FORUM_GROUPS = [
  { id: 'pregnancy', label: 'היריון ולידה', icon: '🤰' },
  { id: 'ivf', label: 'IVF ופוריות', icon: '👶' },
  { id: 'diabetes', label: 'סוכרת', icon: '💉' },
  { id: 'cancer', label: 'סרטן וכימותרפיה', icon: '🎗️' },
  { id: 'heart', label: 'מחלות לב', icon: '❤️' },
  { id: 'mental', label: 'בריאות הנפש', icon: '🧠' },
  { id: 'chronic', label: 'כאב כרוני', icon: '💊' },
  { id: 'general', label: 'כללי', icon: '💬' },
]

export const moderateContent = async (text) => {
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `בדוק את הטקסט הבא ואמר אם הוא מתאים לפרסום בפורום תמיכה רפואי אנונימי.
הטקסט אינו מתאים אם הוא מכיל:
- מילים גסות, פוגעניות, או תוכן שנאה
- עצות רפואיות ספציפיות מסוכנות (מינונים, הוראות טיפול ספציפיות)
- ספאם, פרסומות, או קישורים חיצוניים
- מידע אישי מזהה (טלפון, כתובת, מייל)
- תוכן מיני מפורש

הטקסט: "${text.replace(/"/g, "'")}"

החזר JSON בלבד ללא טקסט נוסף: {"safe": true, "reason": ""}`
            }]
          }]
        })
      }
    )
    const data = await response.json()
    const raw = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}'
    const match = raw.match(/\{[\s\S]*\}/)
    if (match) return JSON.parse(match[0])
    return { safe: true, reason: '' }
  } catch {
    return { safe: true, reason: '' }
  }
}

export const addPost = async (userId, groupId, content) => {
  await addDoc(collection(db, "forumPosts"), {
    groupId, content, userId,
    likes: 0, likedBy: [], reported: false,
    createdAt: new Date().toISOString()
  })
}

export const getPosts = async (groupId) => {
  const q = query(collection(db, "forumPosts"), where("groupId", "==", groupId), where("reported", "==", false))
  const snapshot = await getDocs(q)
  return snapshot.docs
    .map(d => ({ id: d.id, ...d.data() }))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
}

export const getPostCounts = async () => {
  const snapshot = await getDocs(query(collection(db, "forumPosts"), where("reported", "==", false)))
  const counts = {}
  snapshot.docs.forEach(d => {
    const g = d.data().groupId
    counts[g] = (counts[g] || 0) + 1
  })
  return counts
}

export const likePost = async (postId, currentLikes, userId, likedBy = []) => {
  if (likedBy.includes(userId)) return false
  await updateDoc(doc(db, "forumPosts", postId), {
    likes: currentLikes + 1,
    likedBy: [...likedBy, userId]
  })
  return true
}

export const reportPost = async (postId) => {
  await updateDoc(doc(db, "forumPosts", postId), { reported: true })
}

export const addComment = async (userId, postId, content) => {
  await addDoc(collection(db, "forumComments"), {
    postId, content, userId,
    createdAt: new Date().toISOString()
  })
}

export const getComments = async (postId) => {
  const q = query(collection(db, "forumComments"), where("postId", "==", postId))
  const snapshot = await getDocs(q)
  return snapshot.docs
    .map(d => ({ id: d.id, ...d.data() }))
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
}
