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
              { text: `אתה עוזר שמסביר מסמכים רפואיים לאנשים רגילים. החזר JSON בלבד.

category: בחר מ: "בדיקות מעבדה","דימות","תרופות","סיכומי ביקורים","הפניות","אחר"
דימות = CT/MRI/רנטגן/אולטרסאונד/סיטי. בדיקות מעבדה = דם, שתן, צואה, תרביות.

לגבי summary ו-analysis — כתוב כאילו אתה מסביר לחבר שלא למד רפואה:
- במקום "פרפורציה" → "קרע או חור"
- במקום "ארוזיה" → "שחיקה של רקמה"
- במקום "האינקוס" → "עצמית קטנה באוזן"
- במקום "SCUTUM" → "דופן גרמי באוזן"
- כל מילה טכנית — החלף במילה פשוטה או הסבר בסוגריים
- אל תאבחן. סיים analysis ב: "מומלץ להתייעץ עם רופא."

{"category":"...","subFolder":"סוג בדיקה","name":"שם 2-4 מילים בעברית","summary":"2-3 משפטים בשפה יומיומית","analysis":"4-6 משפטים בשפה יומיומית","date":"YYYY-MM-DD","tasks":[]}` }
            ]
          }]
        })
      }
    )

    const data = await response.json()
    if (!data.candidates?.length) throw new Error('No candidates')
    const text = data.candidates[0]?.content?.parts?.[0]?.text
    if (!text) throw new Error('Empty response from AI')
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
  const response = await fetch(`https://localhost:7277/api/documents?userId=1`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: documentData.name,
      fileUrl: documentData.fileUrl,
      type: documentData.type,
      subFolder: documentData.subFolder,
      summary: documentData.notes,
      date: documentData.date
    })
  })

  if (!response.ok) throw new Error("שגיאה בשמירת המסמך")

  const created = await response.json()
  return created.id
}

export const getDocuments = async (userId) => {
  const response = await fetch(`https://localhost:7277/api/documents?userId=1`)

  if (!response.ok) throw new Error("שגיאה בטעינת המסמכים")

  const documents = await response.json()

  // The API calls it "summary"; this UI calls it "notes".
  return documents.map(d => ({ ...d, notes: d.summary }))
}

export const deleteDocument = async (docId) => {
  await deleteDoc(doc(db, "documents", docId))
}