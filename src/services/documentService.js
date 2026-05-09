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
              {
                inline_data: {
                  mime_type: file.type,
                  data: base64
                }
              },
              {
                text: `אתה עוזר רפואי שמסייע למטופלים להבין את המסמכים שלהם.
נתח את המסמך הרפואי והחזר תשובה בפורמט JSON בלבד, ללא טקסט נוסף:
{
  "category": "קטגוריה אחת מתוך: בדיקות דם, דימות, תרופות, סיכומי ביקורים, הפניות, אחר",
  "subFolder": "תיקיית משנה ספציפית (למשל: MRI, CT, אולטרסאונד, בדיקת דם כללית, המטולוגיה)",
  "name": "שם קצר ותיאורי למסמך בעברית - 2-4 מילים (דוגמאות: הפניה - בדיקת דם, בדיקת MRI ברך, סיכום ביקור - קרדיולוג, מרשם אמוקסיצילין, תוצאות ספירת דם)",
  "summary": "סיכום של 2-3 משפטים בעברית פשוטה ומובנת לאדם שאינו רופא - מה הבדיקה, מה הממצאים העיקריים",
  "analysis": "ניתוח מפורט בעברית: ממצאים מרכזיים, ערכים חריגים אם יש, משמעות הבדיקה, המלצות הרופא - 4-8 משפטים",
  "date": "תאריך המסמך בפורמט YYYY-MM-DD אם מופיע, אחרת תאריך היום",
  "tasks": [
    { "text": "תיאור פעולה נדרשת בעברית (לדוגמה: לקבוע תור לבדיקת המשך, לחזור לרופא עם תוצאות)", "urgent": false }
  ]
}
אם אין משימות/פעולות נדרשות — החזר tasks כמערך ריק [].`
              }
            ]
          }]
        })
      }
    )

    const data = await response.json()
    console.log('Gemini response:', data)

    if (!data.candidates || data.candidates.length === 0) {
      console.error('Gemini blocked or empty:', data)
      throw new Error('No candidates')
    }

    const text = data.candidates[0].content.parts[0].text
    console.log('Gemini text:', text)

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