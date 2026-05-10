import { db } from '../firebase'
import { collection, addDoc, getDocs, deleteDoc, doc, query, where } from 'firebase/firestore'

export const METRIC_TYPES = [
  { key: 'bloodPressure', label: 'לחץ דם', unit: 'mmHg', color: '#E07070' },
  { key: 'weight', label: 'משקל', unit: 'ק"ג', color: '#A89582' },
  { key: 'sugar', label: 'סוכר', unit: 'mg/dL', color: '#70A8E0' },
  { key: 'pulse', label: 'דופק', unit: 'bpm', color: '#70C070' },
  { key: 'oxygen', label: 'חמצן בדם', unit: '%', color: '#C070C0' },
]

export const getHealthMetrics = async (uid) => {
  const q = query(collection(db, 'healthMetrics'), where('uid', '==', uid))
  const snap = await getDocs(q)
  return snap.docs.map(d => ({ id: d.id, ...d.data() }))
}

export const addHealthMetric = async (uid, data) => {
  const ref = await addDoc(collection(db, 'healthMetrics'), {
    ...data, uid, createdAt: new Date().toISOString()
  })
  return ref.id
}

export const deleteHealthMetric = async (id) => {
  await deleteDoc(doc(db, 'healthMetrics', id))
}
