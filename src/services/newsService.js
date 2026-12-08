import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore'
import { db, isFirebaseConfigured } from '../firebase/firebase'
import { uploadImages } from './cloudinaryService'

const COL = 'news'


export async function fetchNews() {
  if (!isFirebaseConfigured || !db) throw new Error('게시판 연결을 준비 중입니다.')

  try {
    const q = query(collection(db, COL), orderBy('createdAt', 'desc'))
    const snap = await getDocs(q)
    const firestoreItems = snap.docs.map((d) => ({
      ...d.data(),
      id: d.id,
      path: `/notice/news/${d.id}`,
    }))
    return firestoreItems
  } catch {
    throw new Error('게시판 연결을 준비 중입니다.')
  }
}

export async function fetchNewsById(id) {

  if (!isFirebaseConfigured || !db) return null

  try {
    const snap = await getDoc(doc(db, COL, id))
    if (!snap.exists()) return null
    return { ...snap.data(), id: snap.id, path: `/notice/news/${snap.id}` }
  } catch {
    return null
  }
}

export async function incrementNewsViews(id) {
  if (!isFirebaseConfigured || !db) return
  try { await updateDoc(doc(db, COL, id), { views: increment(1) }) } catch { /* 조회수 실패는 본문 열람을 막지 않는다. */ }
}

export async function deleteNews(id) {
  if (!isFirebaseConfigured || !db) throw new Error('Firebase가 설정되지 않았습니다.')
  await deleteDoc(doc(db, COL, id))
}

export async function addNews({ category, title, content, imageFiles = [] }) {
  if (!isFirebaseConfigured || !db) throw new Error('Firebase가 설정되지 않았습니다.')

  const paragraphs = content.split('\n').map((p) => p.trim()).filter(Boolean)
  let images = []
  if (imageFiles.length > 0) {
    images = await uploadImages(imageFiles)
  }

  const ref = await addDoc(collection(db, COL), {
    category,
    title,
    content: paragraphs,
    images,
    summary: paragraphs[0]?.slice(0, 80) ?? '',
    author: '관리자',
    views: 0,
    date: new Date().toISOString().slice(0, 10),
    createdAt: serverTimestamp(),
  })
  return ref.id
}

export async function updateNews(id, { category, title, content, imageFiles = [], existingImages = [] }) {
  if (!isFirebaseConfigured || !db) throw new Error('Firebase가 설정되지 않았습니다.')

  const paragraphs = content.split('\n').map((p) => p.trim()).filter(Boolean)
  let newImages = []
  if (imageFiles.length > 0) {
    newImages = await uploadImages(imageFiles)
  }

  await updateDoc(doc(db, COL, id), {
    category,
    title,
    content: paragraphs,
    images: [...existingImages, ...newImages],
    summary: paragraphs[0]?.slice(0, 80) ?? '',
    updatedAt: serverTimestamp(),
  })
}

