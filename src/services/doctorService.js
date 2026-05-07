import { collection, addDoc, getDocs, 
         deleteDoc, updateDoc, doc, query, where } from "firebase/firestore"
import { db } from "../firebase"

export const addDoctor = async (userId, doctorData) => {
  await addDoc(collection(db, "doctors"), {
    ...doctorData,
    userId,
    createdAt: new Date().toISOString()
  })
}

export const getDoctors = async (userId) => {
  const q = query(collection(db, "doctors"), where("userId", "==", userId))
  const snapshot = await getDocs(q)
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
}

export const updateDoctor = async (doctorId, doctorData) => {
  await updateDoc(doc(db, "doctors", doctorId), doctorData)
}

export const deleteDoctor = async (doctorId) => {
  await deleteDoc(doc(db, "doctors", doctorId))
}