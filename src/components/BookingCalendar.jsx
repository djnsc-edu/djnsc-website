import { useEffect, useState } from 'react'
import { bookingCall, bookingDate, bookingEnabled } from '../services/bookingService'
import './BookingCalendar.css'

export default function BookingCalendar({ value, onChange }) {
  const today = bookingDate()
  const last = bookingDate(30)
  const [month, setMonth] = useState(() => value.slice(0, 7))
  const [calendar, setCalendar] = useState(null)
  const [failed, setFailed] = useState(false)
  const [revision, setRevision] = useState(0)
  useEffect(() => {
    if (!bookingEnabled) return
    let active = true
    const refresh = () => bookingCall('bookingCalendar', { month }).then(data => {
      if (!Array.isArray(data.days)) throw new Error('Invalid calendar')
      if (active) { setCalendar({ month, days: data.days }); setFailed(false) }
    }).catch(() => { if (active) { setCalendar(null); setFailed(true) } })
    refresh()
    const timer = setInterval(refresh, 30000)
    window.addEventListener('focus', refresh)
    return () => { active = false; clearInterval(timer); window.removeEventListener('focus', refresh) }
  }, [month, revision])
  const ready = calendar?.month === month && !failed
  const [year, number] = month.split('-').map(Number)
  const start = new Date(Date.UTC(year, number - 1, 1)).getUTCDay()
  const count = new Date(Date.UTC(year, number, 0)).getUTCDate()
  const shift = offset => setMonth(new Date(Date.UTC(year, number - 1 + offset, 1)).toISOString().slice(0, 7))

  return <div className={`booking-calendar${!ready && !failed ? ' booking-calendar--loading' : ''}`} role="group" aria-label="상담 날짜 선택 달력">
    <div className="booking-calendar__header">
      <button type="button" aria-label="이전 달" disabled={month <= today.slice(0, 7)} onClick={() => shift(-1)}>‹</button>
      <strong aria-live="polite">{year}년 {number}월</strong>
      <button type="button" aria-label="다음 달" disabled={month >= last.slice(0, 7)} onClick={() => shift(1)}>›</button>
    </div>
    <div className="booking-calendar__grid">
      {['일', '월', '화', '수', '목', '금', '토'].map(day => <span className="booking-calendar__weekday" key={day}>{day}</span>)}
      {Array.from({ length: start }, (_, index) => <span key={`blank-${index}`} />)}
      {Array.from({ length: count }, (_, index) => {
        const day = index + 1
        const date = `${month}-${String(day).padStart(2, '0')}`
        const sunday = (start + index) % 7 === 0
        const status = ready ? calendar.days.find(item => item.date === date) : null
        const full = status?.full
        const closed = sunday || status?.closed || status?.holiday
        return <button type="button" key={date} disabled={!ready || !status || date < today || date > last || closed || full} aria-pressed={date === value} aria-current={date === today ? 'date' : undefined} aria-label={`${year}년 ${number}월 ${day}일${full ? ' 마감' : closed ? ' 휴무' : ''}${date === today ? ' 오늘' : ''}`} onClick={() => onChange(date)}>{day}{full ? <small className="booking-calendar__full">마감</small> : date === today ? <small>오늘</small> : null}</button>
      })}
    </div>
    {!ready && <p className="booking-calendar__status" role="status">{failed ? '예약 현황을 불러오지 못했습니다.' : <><span className="booking-calendar__spinner" aria-hidden="true" />예약 현황 확인 중…</>}</p>}
    {failed && <button type="button" onClick={() => { setFailed(false); setRevision(number => number + 1) }}>다시 확인</button>}
    <p className="booking-calendar__selected">선택한 날짜: <strong>{value}</strong></p>
  </div>
}
