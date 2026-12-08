const endpoint = import.meta.env.VITE_BOOKING_SCRIPT_URL || ''
export const bookingEnabled = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(endpoint)
export const bookingDate = (offset = 0) => new Date(Date.now() + 9 * 3600000 + offset * 86400000).toISOString().slice(0, 10)
const snapshots = new Map()
const pending = new Map()
let generation = 0
function invalidate() { generation++; snapshots.clear(); pending.clear() }
async function calendarSnapshot(month) {
  const cached = snapshots.get(month)
  if (cached && Date.now() - cached.at < 15000) return cached.data
  if (pending.has(month)) return pending.get(month)
  const version = generation
  const request = send('bookingCalendar', { month }).then(data => {
    if (version === generation) snapshots.set(month, { at: Date.now(), data })
    return data
  }).finally(() => { if (pending.get(month) === request) pending.delete(month) })
  pending.set(month, request)
  return request
}
export async function bookingCall(name, data = {}) {
  if (!bookingEnabled) throw new Error('예약 서비스 연결 준비 중입니다.')
  if (name === 'bookingCalendar') return calendarSnapshot(data.month)
  if (name === 'bookingAvailability') {
    const calendar = await calendarSnapshot(data.date.slice(0, 7))
    const available = calendar.days?.find(day => day.date === data.date)?.availability
    if (available) {
      const slots = (available.slots || []).map(slot => ({ ...slot, available: slot.available && Date.parse(`${data.date}T${slot.time}:00+09:00`) > Date.now() }))
      return { ...available, slots, times: slots.filter(slot => slot.available).map(slot => slot.time) }
    }
    return send(name, data)
  }
  if (name === 'bookingStatus') return send(name, data)
  invalidate()
  try { return await send(name, data) } finally { invalidate() }
}
async function send(name, data) {
  const read = name === 'bookingAvailability' || name === 'bookingCalendar'
  const query = name === 'bookingCalendar' ? `month=${encodeURIComponent(data.month)}&slots=1` : `date=${encodeURIComponent(data.date)}`
  const response = await fetch(read ? `${endpoint}?${query}` : endpoint, {
    method: read ? 'GET' : 'POST', credentials: 'omit', redirect: 'follow', signal: AbortSignal.timeout(45000),
    ...(read ? {} : { body: new URLSearchParams({ payload: JSON.stringify({ ...data, action: name === 'cancelBooking' ? 'cancel' : name === 'bookingStatus' ? 'status' : 'book' }) }) }),
  })
  if (!response.ok) throw new Error('예약 서버에 연결하지 못했습니다.')
  const result = await response.json()
  if (!result.ok) { const error = new Error(result.error); error.code = 'booking/rejected'; throw error }
  return result.data
}
export function bookingError(error) {
  return error.code === 'booking/rejected' && /[가-힣]/.test(error.message) ? error.message : '처리 결과를 확인하지 못했습니다. 같은 내용으로 다시 시도해 주세요.'
}
