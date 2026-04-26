import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDoakX5g629Mqywl4eaXJETE3ZNVaLRse0",
  authDomain: "melio-6f87e.firebaseapp.com",
  projectId: "melio-6f87e",
  storageBucket: "melio-6f87e.firebasestorage.app",
  messagingSenderId: "77815155673",
  appId: "1:77815155673:web:4a6c45921e62d7164227c8"
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);