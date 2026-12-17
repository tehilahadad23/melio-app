import { collection, addDoc, getDocs, updateDoc, doc, query, where } from "firebase/firestore"
import { db } from "../firebase"

const API_URL = import.meta.env.VITE_API_URL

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
    const response = await fetch(`${API_URL}/api/ai/moderate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text })
    })

    if (!response.ok) throw new Error(`Server returned ${response.status}`)
    return await response.json()

  } catch (error) {
    console.error('שגיאה בבדיקת התוכן:', error)
    // Fail-closed: if we couldn't check the post, we don't publish it.
    return { safe: false, reason: 'לא הצלחנו לבדוק את הפוסט כרגע. נסו שוב בעוד רגע.' }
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
