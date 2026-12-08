import { initializeApp } from 'firebase-admin/app'
import { getFirestore, Timestamp } from 'firebase-admin/firestore'
import { onCall, HttpsError } from 'firebase-functions/v2/https'
import { onSchedule } from 'firebase-functions/v2/scheduler'
import { defineSecret } from 'firebase-functions/params'
import { createHash } from 'node:crypto'
import { defaults, kstDate, validDate, validateSettings, slotsFor, expiryAfterYear, existingReservation } from './booking.mjs'

initializeApp()
const db = getFirestore()
const holidayKey = defineSecret('HOLIDAY_API_KEY')
const options = { region: 'asia-northeast3', secrets: [holidayKey], maxInstances: 10 }
const settingsRef = db.doc('bookingSettings/current')
const fail = (message, code = 'failed-precondition') => { throw new HttpsError(code, message) }
function admin(request) { if (request.auth?.token?.bookingAdmin !== true) fail('예약 관리 권한이 필요합니다.', 'permission-denied') }
function identity(request) {
  const phone = request.auth?.token?.phone_number
  if (!/^\+8210\d{8}$/.test(phone || '')) fail('휴대폰 인증이 필요합니다.', 'unauthenticated')
  return { phone, key: createHash('sha256').update(phone).digest('hex') }
}
async function holidays(year) {
  const params = new URLSearchParams({ serviceKey: holidayKey.value(), solYear: year, numOfRows: '100', _type: 'json' })
  try {
    const response = await fetch(`https://apis.data.go.kr/B090041/openapi/service/SpcdeInfoService/getRestDeInfo?${params}`, { signal: AbortSignal.timeout(10000) })
    const data = await response.json()
    const body = data.response?.body
    if (!response.ok || data.response?.header?.resultCode !== '00' || !body || Number(body.totalCount) < 1) throw new Error('holiday response')
    const items = Array.isArray(body.items.item) ? body.items.item : [body.items.item]
    return items.filter(item => item.isHoliday === 'Y').map(item => String(item.locdate).replace(/(\d{4})(\d{2})(\d{2})/, '$1-$2-$3'))
  } catch { fail('공휴일 정보를 확인하지 못했습니다. 잠시 후 다시 시도해 주세요.', 'unavailable') }
}
export const bookingAvailability = onCall(options, async request => {
  const date = request.data?.date
  if (!validDate(date) || date <= kstDate() || date > kstDate(Date.now() + 30 * 86400000)) fail('내일부터 30일 이내 날짜를 선택해 주세요.', 'invalid-argument')
  const [config, day, excluded] = await Promise.all([settingsRef.get(), db.doc(`bookingDays/${date}`).get(), holidays(date.slice(0, 4))])
  const settings = config.exists ? config.data() : defaults
  return { times: slotsFor(date, settings, excluded, Object.values(day.data()?.slots || {})), duration: settings.duration, holiday: excluded.includes(date), closed: settings.closedDates.includes(date) }
})
export const createBooking = onCall(options, async request => {
  const { phone, key } = identity(request)
  const { date, time, name, grade, note = '', consent } = request.data || {}
  if (!validDate(date) || !/^\d{2}:\d{2}$/.test(time || '') || typeof name !== 'string' || !name.trim() || name.length > 40 || !/^(초[1-6]|중[1-3]|고[1-3])$/.test(grade || '') || typeof note !== 'string' || note.length > 1000 || consent !== true) fail('예약 내용을 확인해 주세요.', 'invalid-argument')
  if (date <= kstDate() || date > kstDate(Date.now() + 30 * 86400000)) fail('내일부터 30일 이내 날짜를 선택해 주세요.')
  const excluded = await holidays(date.slice(0, 4))
  const dayRef = db.doc(`bookingDays/${date}`)
  const phoneRef = db.doc(`bookingPhones/${key}`)
  const recordRef = db.collection('bookings').doc()
  return db.runTransaction(async tx => {
    const [config, day, existing] = await Promise.all([tx.get(settingsRef), tx.get(dayRef), tx.get(phoneRef)])
    let prior
    try { prior = existingReservation(existing.data(), date, time) } catch (error) { fail(error.message, 'already-exists') }
    if (prior) return prior
    const settings = config.exists ? config.data() : defaults
    const slots = day.data()?.slots || {}
    if (!slotsFor(date, settings, excluded, Object.values(slots)).includes(time)) fail('선택한 시간은 예약할 수 없습니다. 다른 시간을 선택해 주세요.', 'already-exists')
    const startAt = Date.parse(`${date}T${time}:00+09:00`)
    const endAt = startAt + settings.duration * 60000
    const expiresAt = Timestamp.fromMillis(expiryAfterYear(endAt))
    tx.set(recordRef, { name: name.trim(), phone, phoneKey: key, grade, note, date, time, startAt, endAt, status: 'confirmed', consentVersion: '2026-09-booking', createdAt: Timestamp.now(), expiresAt })
    tx.set(dayRef, { slots: { ...slots, [recordRef.id]: { startAt, endAt } }, expiresAt })
    tx.set(phoneRef, { id: recordRef.id, date, time, endAt, expiresAt })
    return { id: recordRef.id, date, time }
  })
})
export const myBooking = onCall({ region: options.region }, async request => {
  const { key } = identity(request)
  const phone = await db.doc(`bookingPhones/${key}`).get()
  if (!phone.exists || phone.data().endAt <= Date.now()) return null
  return { id: phone.data().id, date: phone.data().date, time: phone.data().time }
})
export const cancelBooking = onCall({ region: options.region }, async request => {
  const isAdmin = request.auth?.token?.bookingAdmin === true
  const key = isAdmin ? null : identity(request).key
  const id = request.data?.id
  if (typeof id !== 'string' || !/^[a-zA-Z0-9]{20}$/.test(id)) fail('예약 번호를 확인해 주세요.')
  return db.runTransaction(async tx => {
    const ref = db.doc(`bookings/${id}`)
    const doc = await tx.get(ref)
    if (!doc.exists || (!isAdmin && doc.data().phoneKey !== key)) fail('예약을 확인할 수 없습니다.', 'permission-denied')
    const booking = doc.data()
    if (booking.status === 'cancelled') return { cancelled: true }
    if (!isAdmin && booking.startAt <= Date.now()) fail('시작된 상담은 학원으로 문의해 주세요.')
    const dayRef = db.doc(`bookingDays/${booking.date}`)
    const phoneRef = db.doc(`bookingPhones/${booking.phoneKey}`)
    const [day, phone] = await Promise.all([tx.get(dayRef), tx.get(phoneRef)])
    const slots = { ...day.data()?.slots }
    delete slots[id]
    tx.set(dayRef, { slots, expiresAt: booking.expiresAt }, { merge: false })
    if (phone.data()?.id === id) tx.delete(phoneRef)
    tx.update(ref, { status: 'cancelled', expiresAt: Timestamp.fromMillis(expiryAfterYear(Date.now())) })
    return { cancelled: true }
  })
})
export const manageBookings = onCall({ region: options.region }, async request => {
  admin(request)
  if (request.data?.action === 'settings') {
    let settings
    try { settings = validateSettings(request.data.settings) } catch (error) { fail(error.message, 'invalid-argument') }
    await settingsRef.set(settings)
  }
  const date = request.data?.date || kstDate()
  if (!validDate(date)) fail('날짜를 확인해 주세요.')
  const [config, rows] = await Promise.all([settingsRef.get(), db.collection('bookings').where('date', '==', date).get()])
  return { settings: config.exists ? config.data() : defaults, bookings: rows.docs.map(doc => ({ id: doc.id, name: doc.data().name, phone: doc.data().phone, grade: doc.data().grade, time: doc.data().time, note: doc.data().note, status: doc.data().status })).sort((a, b) => a.time.localeCompare(b.time)) }
})
export const purgeExpiredBookings = onSchedule({ schedule: 'every day 03:00', timeZone: 'Asia/Seoul', region: options.region }, async () => {
  for (const collection of ['bookings', 'bookingPhones', 'bookingDays']) {
    let rows
    do {
      rows = await db.collection(collection).where('expiresAt', '<=', Timestamp.now()).limit(400).get()
      const batch = db.batch()
      rows.docs.forEach(doc => batch.delete(doc.ref))
      if (rows.size) await batch.commit()
    } while (rows.size === 400)
  }
})
