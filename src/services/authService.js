import { getAuth, createUserWithEmailAndPassword,
         signInWithEmailAndPassword, signOut, sendPasswordResetEmail,
         GoogleAuthProvider, signInWithRedirect, getRedirectResult } from "firebase/auth"
import { app } from "../firebase"

const auth = getAuth(app)

export const registerWithEmail = async (email, password) => {
  const result = await createUserWithEmailAndPassword(auth, email, password)
  return result.user
}

export const loginWithEmail = async (email, password) => {
  const result = await signInWithEmailAndPassword(auth, email, password)
  return result.user
}

export const logout = async () => {
  await signOut(auth)
}

export const resetPassword = async (email) => {
  await sendPasswordResetEmail(auth, email)
}

export const loginWithGoogle = async () => {
  const provider = new GoogleAuthProvider()
  await signInWithRedirect(auth, provider)
}

export const getGoogleRedirectResult = async () => {
  const result = await getRedirectResult(auth)
  return result?.user || null
}