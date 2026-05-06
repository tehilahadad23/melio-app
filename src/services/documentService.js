import { collection, addDoc, getDocs, 
         deleteDoc, doc, query, where } from "firebase/firestore"
import { db } from "../firebase"

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET

export const uploadFile = async (file) => {
  const formData = new FormData()
  formData.append("file", file)
  formData.append("upload_preset", UPLOAD_PRESET)

  const response = await fetch(
    'https://api.cloudinary.com/v1_1/' + CLOUD_NAME + '/raw/upload',
    { method: "POST", body: formData }
  )
  const data = await response.json()
  return data.secure_url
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