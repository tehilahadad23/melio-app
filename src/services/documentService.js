import { collection, addDoc, getDocs, 
         deleteDoc, doc, query, where } from "firebase/firestore"
import { db } from "../firebase"

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET
const ANTHROPIC_API_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY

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

    const mediaType = isImage ? file.type : 'application/pdf'

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true'
      },
      body: JSON.stringify({
        model: 'claude-opus-4-5',
        max_tokens: 1024,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: isPDF ? 'document' : 'image',
                source: {
                  type: 'base64',
                  media_type: mediaType,
                  data: base64
                }
              },
              {
                type: 'text',
                text: `אנא נתח את המסמך הרפואי הזה והחזר תשובה בפורמט JSON בלבד:
{
  "category": "קטגוריה מתוך: בדיקות דם, דימות, תרופות, סיכומי ביקורים, הפניות, אחר",
  "subFolder": "תיקיית משנה ספציפית (למשל: MRI, CT, אולטרסאונד, בדיקת דם כללית)",
  "summary": "סיכום קצר של 2-3 משפטים בעברית",
  "date": "תאריך המסמך בפורמט YYYY-MM-DD אם קיים, אחרת תאריך היום"
}`
              }
            ]
          }
        ]
      })
    })

    const data = await response.json()
    const text = data.content[0].text
    const clean = text.replace(/```json|```/g, '').trim()
    return JSON.parse(clean)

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
  await addDoc(collection(db, "documents"), {
    ...documentData,
    userId,
    createdAt: new Date().toISOString()
  })
}

export const getDocuments = async (userId) => {
  const q = query(collection(db, "documents"), where("userId", "==", userId))
  const snapshot = await getDocs(q)
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
}

export const deleteDocument = async (docId) => {
  await deleteDoc(doc(db, "documents", docId))
}