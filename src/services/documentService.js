import { collection, addDoc, getDocs, 
         deleteDoc, doc, query, where } from "firebase/firestore"
import { db } from "../firebase"

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET
const API_URL = import.meta.env.VITE_API_URL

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
    const formData = new FormData()
    formData.append("file", file)

    const response = await fetch(`${API_URL}/api/ai/analyze-document`, {
      method: "POST",
      body: formData
    })

    if (!response.ok) throw new Error(`Server returned ${response.status}`)
    return await response.json()

  } catch (error) {
    console.error('שגיאה בניתוח המסמך:', error)
    return {
      isMedical: true,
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