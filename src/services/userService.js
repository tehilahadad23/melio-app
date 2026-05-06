import { doc, setDoc, getDoc } from "firebase/firestore"
import { db } from "../firebase"

export const saveUserProfile = async (userId, userData) => {
  await setDoc(doc(db, "users", userId), userData)
}

export const getUserProfile = async (userId) => {
  const docRef = doc(db, "users", userId)
  const docSnap = await getDoc(docRef)
  if (docSnap.exists()) {
    return docSnap.data()
  }
  return null
}