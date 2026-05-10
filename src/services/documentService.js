import { collection, addDoc, getDocs, 
         deleteDoc, doc, query, where } from "firebase/firestore"
import { db } from "../firebase"

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY

export const uploadFile = async (file) => {
  const formData = new FormData()
  formData.append("file", file)
  formData.append("upload_preset", UPLOAD_PRESET)
  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/auto/upload`,
    { method: "POST", body: formData }
  )
  const data = await response.json()
  return data.secure_url
}

export const analyzeDocument = async (file) => {
  try {
    const isImage = file.type.startsWith('image/')
    const isPDF = file.type === 'application/pdf'

    if (!isImage && !isPDF) {
      return {
        category: 'אחר',
        subFolder: 'כללי',
        summary: 'לא ניתן לנתח קובץ מסוג זה',
        date: new Date().toISOString().split('T')[0]
      }
    }

    const base64 = await new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result.split(',')[1])
      reader.onerror = reject
      reader.readAsDataURL(file)
    })

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [
              { inline_data: { mime_type: file.type, data: base64 } },
              { text: `אתה עוזר רפואי. נתח את המסמך והחזר JSON בלבד ללא טקסט נוסף.
אם המסמך אינו רפואי (לא בדיקה, מרשם, סיכום רופא, הפניה וכו') — החזר category "אחר" וכתוב בsummary "מסמך זה אינו מסמך רפואי".
אחרת נתח אותו רפואית.
{"category":"בדיקות דם/דימות/תרופות/סיכומי ביקורים/הפניות/אחר","subFolder":"תיקיית משנה ספציפית","name":"שם קצר 2-4 מילים בעברית","summary":"סיכום 2-3 משפטים בעברית","analysis":"ניתוח מפורט 4-8 משפטים בעברית","date":"YYYY-MM-DD אם מופיע אחרת תאריך היום","tasks":[{"text":"פעולה נדרשת","urgent":false}]}
אם אין משימות החזר tasks כמערך ריק.` }
            ]
          }]
        })
      }
    )

    const data = await response.json()
    if (!data.candidates?.length) throw new Error('No candidates')
    const text = data.candidates[0].content.parts[0].text
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (!jsonMatch) throw new Error('No JSON in response')
    return JSON.parse(jsonMatch[0])

  } catch (error) {
    console.error('שגיאה בניתוח המסמך:', error)
    return {
      category: 'אחר',
      subFolder: 'כללי',
      summary: 'לא ניתן לנתח את המסמך',
      date: new Date().toISOString().split('T')[0]
    }
  }
}

export const addDocument = async (userId, documentData) => {
  const ref = await addDoc(collection(db, "documents"), {
    ...documentData,
    userId,
    createdAt: new Date().toISOString()
  })
  return ref.id
}

export const getDocuments = async (userId) => {
  const q = query(collection(db, "documents"), where("userId", "==", userId))
  const snapshot = await getDocs(q)
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
}

export const deleteDocument = async (docId) => {
  await deleteDoc(doc(db, "documents", docId))
}