export const defaults = { start: '10:00', end: '16:00', duration: 30, closedDates: [], horizon: 30 }
export function existingReservation(previous, date, time, now = Date.now()) {
  if (!previous || previous.endAt <= now) return null
  if (previous.date === date && previous.time === time) return { id: previous.id, date, time }
  throw new Error('이미 예약된 상담이 있습니다. 기존 예약을 취소한 후 다시 신청해 주세요.')
}
export const kstDate = (now = Date.now()) => new Date(now + 9 * 3600000).toISOString().slice(0, 10)
export function validDate(date) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false
  const parsed = new Date(`${date}T00:00:00Z`)
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date
}
export function expiryAfterYear(endAt) { const date = new Date(endAt); date.setUTCFullYear(date.getUTCFullYear() + 1); return date.getTime() }
export function validateSettings(data) {
  if (!data || !/^\d{2}:\d{2}$/.test(data.start) || !/^\d{2}:\d{2}$/.test(data.end)) throw new Error('운영 시간을 확인해 주세요.')
  const mins = time => Number(time.slice(0, 2)) * 60 + Number(time.slice(3))
  if ([data.start, data.end].some(time => +time.slice(0, 2) > 23 || +time.slice(3) > 59) || mins(data.start) >= mins(data.end) || ![30, 60].includes(data.duration)) throw new Error('시간 범위와 상담 시간을 확인해 주세요.')
  if (!Array.isArray(data.closedDates) || data.closedDates.length > 366 || !data.closedDates.every(validDate)) throw new Error('휴무일을 확인해 주세요.')
  return { start: data.start, end: data.end, duration: data.duration, closedDates: [...new Set(data.closedDates)], horizon: 30 }
}
export function slotsFor(date, settings, holidays, occupied = [], now = Date.now()) {
  if (!validDate(date) || date <= kstDate(now) || date > kstDate(now + settings.horizon * 86400000) || holidays.includes(date) || settings.closedDates.includes(date)) return []
  const start = +settings.start.slice(0, 2) * 60 + +settings.start.slice(3)
  const end = +settings.end.slice(0, 2) * 60 + +settings.end.slice(3)
  const times = []
  for (let minute = start; minute + settings.duration <= end; minute += settings.duration) {
    const time = `${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`
    const from = Date.parse(`${date}T${time}:00+09:00`)
    if (!occupied.some(booking => booking.startAt < from + settings.duration * 60000 && booking.endAt > from)) times.push(time)
  }
  return times
}
