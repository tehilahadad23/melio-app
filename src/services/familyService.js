import { collection, addDoc, getDocs, deleteDoc, updateDoc, doc, query, where } from "firebase/firestore"
import { db } from "../firebase"

export const RELATIONS = ['בן/בת זוג', 'בן', 'בת', 'אב', 'אם', 'אח', 'אחות', 'סבא', 'סבתא', 'אחר']

export const addMember = async (userId, memberData) => {
  const ref = await addDoc(collection(db, "familyMembers"), {
    ...memberData, userId, createdAt: new Date().toISOString()
  })
  return ref.id
}

export const getMembers = async (userId) => {
  const q = query(collection(db, "familyMembers"), where("userId", "==", userId))
  const snap = await getDocs(q)
  return snap.docs.map(d => ({ id: d.id, ...d.data() }))
}

export const updateMember = async (memberId, data) => {
  await updateDoc(doc(db, "familyMembers", memberId), data)
}

export const deleteMember = async (memberId) => {
  await deleteDoc(doc(db, "familyMembers", memberId))
}
