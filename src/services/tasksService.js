import { collection, addDoc, getDocs, updateDoc, deleteDoc, doc, query, where } from "firebase/firestore"
import { db } from "../firebase"

export const addTask = async (userId, task) => {
  const ref = await addDoc(collection(db, "tasks"), {
    text: task.text,
    urgent: task.urgent || false,
    documentName: task.documentName || '',
    documentId: task.documentId || '',
    userId,
    completed: false,
    createdAt: new Date().toISOString()
  })
  return ref.id
}

export const getTasks = async (userId) => {
  const q = query(collection(db, "tasks"), where("userId", "==", userId))
  const snapshot = await getDocs(q)
  return snapshot.docs.map(d => ({ id: d.id, ...d.data() }))
}

export const toggleTask = async (taskId, completed) => {
  await updateDoc(doc(db, "tasks", taskId), { completed })
}

export const deleteTask = async (taskId) => {
  await deleteDoc(doc(db, "tasks", taskId))
}
