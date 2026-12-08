import {
  GoogleAuthProvider,
  OAuthProvider,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  setPersistence,
  updateProfile,
  browserLocalPersistence,
  browserSessionPersistence,
} from 'firebase/auth'
import { doc, setDoc, serverTimestamp } from 'firebase/firestore'
import { academyConfig } from '../data/academyConfig'
import {
  auth,
  db,
  isAppleAuthEnabled,
  isFirebaseConfigured,
} from '../firebase/firebase'

const googleProvider = new GoogleAuthProvider()
const appleProvider  = new OAuthProvider('apple.com')

googleProvider.setCustomParameters({ prompt: 'select_account' })

export async function loginWithGoogle() {
  if (!academyConfig.allowRegistration) throw new Error('소셜 로그인은 준비 중입니다. 기존 회원은 이메일로 로그인해 주세요.')
  ensureFirebaseConfigured()
  await setPersistence(auth, browserLocalPersistence)
  const result = await signInWithPopup(auth, googleProvider)
  await saveUser(result.user, false)
  return result.user
}

export async function loginWithApple() {
  if (!academyConfig.allowRegistration) throw new Error('소셜 로그인은 준비 중입니다. 기존 회원은 이메일로 로그인해 주세요.')
  ensureFirebaseConfigured()
  if (!isAppleAuthEnabled) {
    throw new Error('Apple 로그인이 아직 설정되지 않았습니다.')
  }
  await setPersistence(auth, browserLocalPersistence)
  const result = await signInWithPopup(auth, appleProvider)
  await saveUser(result.user, false)
  return result.user
}

export async function loginWithEmail(email, password, rememberMe = false) {
  ensureFirebaseConfigured()
  await setPersistence(auth, rememberMe ? browserLocalPersistence : browserSessionPersistence)
  const result = await signInWithEmailAndPassword(auth, email.trim(), password)
  await saveUser(result.user, false)
  return result.user
}

export async function signUpWithEmail(name, email, password) {
  if (!academyConfig.allowRegistration) throw new Error('현재 신규 회원가입을 준비하고 있습니다.')
  ensureFirebaseConfigured()
  await setPersistence(auth, browserLocalPersistence)
  const result = await createUserWithEmailAndPassword(auth, email.trim(), password)
  await updateProfile(result.user, { displayName: name })
  await saveUser(result.user, true)
  return result.user
}

export async function sendPasswordReset(email) {
  ensureFirebaseConfigured()
  await sendPasswordResetEmail(auth, email.trim())
}

export async function logout() {
  if (!isFirebaseConfigured) return
  await signOut(auth)
}

function ensureFirebaseConfigured() {
  if (!isFirebaseConfigured || !auth) {
    throw new Error('Firebase가 설정되지 않았습니다.')
  }
}

async function saveUser(user, isNewUser) {
  if (!db) return
  try {
    const profile = {
      uid:         user.uid,
      displayName: user.displayName,
      email:       user.email,
      photoURL:    user.photoURL,
      lastLoginAt: serverTimestamp(),
    }

    if (isNewUser) profile.createdAt = serverTimestamp()
    await setDoc(doc(db, 'users', user.uid), profile, { merge: true })
  } catch { /* Firestore 미설정 시 무시 */ }
}
