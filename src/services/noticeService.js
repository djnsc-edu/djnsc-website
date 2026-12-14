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
import openingNewsData from '../data/openingNewsData'

const COL = 'notices'
const OPENING_COL = 'opening-notices'


export async function addNotice({ category, title, content, imageFiles = [] }) {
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

export async function fetchNotices() {
  if (!isFirebaseConfigured || !db) throw new Error('게시판 연결을 준비 중입니다.')

  try {
    const q = query(collection(db, COL), orderBy('createdAt', 'desc'))
    const snap = await getDocs(q)

    const firestoreNotices = snap.docs.map((d) => ({
      ...d.data(),
      id: d.id,
      path: `/notice/${d.id}`,
    }))

    return firestoreNotices
  } catch {
    throw new Error('게시판 연결을 준비 중입니다.')
  }
}

export async function addOpeningNotice({ title, content, imageFiles = [] }) {
  if (!isFirebaseConfigured || !db) throw new Error('Firebase가 설정되지 않았습니다.')

  const paragraphs = content.split('\n').map((p) => p.trim()).filter(Boolean)
  let images = []
  if (imageFiles.length > 0) {
    images = await uploadImages(imageFiles)
  }

  const ref = await addDoc(collection(db, OPENING_COL), {
    category: '개강소식',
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

// 개강소식 목록: Firestore 글과 블로그에서 가져온 정적 목록(openingNewsData)을 병합해 최신순으로 반환.
// Firebase 미설정 시에는 정적 목록만 반환한다.
export async function fetchOpeningNotices() {
  if (!isFirebaseConfigured || !db) return [...openingNewsData]

  try {
    const q = query(collection(db, OPENING_COL), orderBy('createdAt', 'desc'))
    const snap = await getDocs(q)

    const firestoreItems = snap.docs.map((d) => ({
      ...d.data(),
      id: d.id,
      path: `/notice/start/${d.id}`,
    }))

    return [...firestoreItems, ...openingNewsData].sort((a, b) =>
      a.date < b.date ? 1 : a.date > b.date ? -1 : 0,
    )
  } catch {
    return [...openingNewsData]
  }
}

export async function fetchOpeningNoticeById(id) {
  // 블로그에서 가져온 정적 개강소식은 본문(content)·이미지를 로컬에서 바로 제공한다.
  const staticItem = openingNewsData.find((item) => item.id === id)
  if (staticItem) return staticItem

  if (!isFirebaseConfigured || !db) return null

  try {
    const snap = await getDoc(doc(db, OPENING_COL, id))
    if (!snap.exists()) return null
    return { ...snap.data(), id: snap.id, path: `/notice/start/${snap.id}` }
  } catch {
    return null
  }
}

export async function updateNotice(id, { category, title, content, imageFiles = [], existingImages = [] }) {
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

export async function fetchNoticeById(id) {

  if (!isFirebaseConfigured || !db) return null

  try {
    const snap = await getDoc(doc(db, COL, id))
    if (!snap.exists()) return null
    return { ...snap.data(), id: snap.id, path: `/notice/${snap.id}` }
  } catch {
    return null
  }
}

export async function incrementNoticeViews(id) {
  if (!isFirebaseConfigured || !db) return
  try { await updateDoc(doc(db, COL, id), { views: increment(1) }) } catch { /* 조회수 실패는 본문 열람을 막지 않는다. */ }
}

export async function incrementOpeningNoticeViews(id) {
  if (!isFirebaseConfigured || !db) return
  try { await updateDoc(doc(db, OPENING_COL, id), { views: increment(1) }) } catch { /* 조회수 실패는 본문 열람을 막지 않는다. */ }
}

export async function deleteNotice(id) {
  if (!isFirebaseConfigured || !db) throw new Error('Firebase가 설정되지 않았습니다.')
  await deleteDoc(doc(db, COL, id))
}

export async function deleteOpeningNotice(id) {
  if (!isFirebaseConfigured || !db) throw new Error('Firebase가 설정되지 않았습니다.')
  await deleteDoc(doc(db, OPENING_COL, id))
}

