import { useEffect, useRef, useState } from 'react'
import BookingCalendar from './BookingCalendar'
import { bookingCall, bookingDate, bookingEnabled, bookingError } from '../services/bookingService'

const grades = ['초1', '초2', '초3', '초4', '초5', '초6', '중1', '중2', '중3', '고1', '고2', '고3']
const sessionKey = 'doseong-reservation'
function savedBooking() {
  try {
    const value = JSON.parse(sessionStorage.getItem(sessionKey))
    return value?.id && value?.token && Date.parse(`${value.date}T${value.time}:00+09:00`) > Date.now() ? value : null
  } catch { return null }
}
function saveBooking(value) {
  try {
    if (value) sessionStorage.setItem(sessionKey, JSON.stringify(value))
    else sessionStorage.removeItem(sessionKey)
  } catch { /* Storage is optional; the server retains the reservation. */ }
}

export default function ConsultationForm() {
  const [date, setDate] = useState(() => bookingDate())
  const [phone, setPhone] = useState('')
  const [time, setTime] = useState('')
  const [availability, setAvailability] = useState(null)
  const [loading, setLoading] = useState(bookingEnabled)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [current, setCurrent] = useState(savedBooking)
  const [checkingStatus, setCheckingStatus] = useState(false)
  const [statusFeedback, setStatusFeedback] = useState('')
  const [revision, setRevision] = useState(0)
  const request = useRef(null)
  const inFlight = useRef(false)
  const resultRef = useRef(null)

  useEffect(() => {
    if (current || !date || !bookingEnabled) return
    const refresh = () => setRevision(value => value + 1)
    const timer = setInterval(refresh, 30000)
    window.addEventListener('focus', refresh)
    return () => { clearInterval(timer); window.removeEventListener('focus', refresh) }
  }, [current, date])

  useEffect(() => {
    if (!bookingEnabled || !date || current) return
    let active = true
    bookingCall('bookingAvailability', { date })
      .then(data => { if (active) setAvailability(data) })
      .catch(error => { if (active) setMessage(bookingError(error)) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [date, revision, current])

  async function handleSubmit(event) {
    event.preventDefault()
    if (inFlight.current || !bookingEnabled || !time || current) return
    const form = event.currentTarget
    const fields = new FormData(form)
    const payload = { date, time, name: fields.get('name').trim(), phone: fields.get('phone').replace(/\D/g, ''), grade: fields.get('grade'), note: fields.get('note'), consent: fields.get('privacy') === 'on', website: fields.get('website') }
    if (!/^010\d{8}$/.test(payload.phone)) { setMessage('휴대폰 번호 11자리를 확인해 주세요.'); return }
    const fingerprint = JSON.stringify(payload)
    if (request.current?.fingerprint !== fingerprint) request.current = { fingerprint, id: crypto.randomUUID() }
    inFlight.current = true
    setBusy(true); setMessage('')
    try {
      const result = await bookingCall('createBooking', { ...payload, requestId: request.current.id })
      saveBooking(result); setCurrent(result); setTime(''); setLoading(false)
      setMessage('상담 신청이 접수되었습니다. 학원 승인 후 예약이 확정됩니다.'); form.reset(); setPhone(''); request.current = null
    } catch (error) {
      setMessage(bookingError(error))
      if (error.code === 'booking/rejected') setTime('')
      setAvailability(null); setLoading(true); setRevision(value => value + 1)
    } finally {
      inFlight.current = false; setBusy(false)
      resultRef.current?.focus()
    }
  }

  async function cancel() {
    if (inFlight.current || !current || !window.confirm('상담 예약을 취소하시겠습니까?')) return
    inFlight.current = true; setBusy(true)
    try {
      await bookingCall('cancelBooking', { id: current.id, token: current.token })
      saveBooking(null); setCurrent(null); setMessage('예약이 취소되었습니다.')
      setTime(''); setAvailability(null); setLoading(Boolean(date)); setRevision(value => value + 1)
    } catch (error) { setMessage(bookingError(error)) }
    finally { inFlight.current = false; setBusy(false); resultRef.current?.focus() }
  }

  async function refreshStatus() {
    if (inFlight.current || !current) return
    inFlight.current = true
    setBusy(true); setCheckingStatus(true); setStatusFeedback('')
    try {
      const result = await bookingCall('bookingStatus', { id: current.id, token: current.token })
      const updated = { ...current, status: result.status }
      saveBooking(updated); setCurrent(updated); setMessage('')
      setStatusFeedback(`방금 확인한 상태: ${result.status === '승인대기' ? '승인 대기' : result.status}`)
    } catch (error) { setStatusFeedback(bookingError(error)) }
    finally { inFlight.current = false; setBusy(false); setCheckingStatus(false) }
  }

  return <form className="reservation-form" onSubmit={handleSubmit}>
    {!bookingEnabled && <p className="reservation-preview" role="status">예약 서비스 연결 준비 중입니다. 현재는 온라인 예약을 접수하지 않습니다.</p>}
    {current ? <div className="booking-selection booking-result">
      <div className="booking-result__status" role="status" aria-live="polite" aria-atomic="true">
        <span className={`booking-status-badge ${current.status === '확정' ? 'booking-status-badge--confirmed' : ''}`}>{current.status === '확정' ? '✓ 예약 확정' : current.status === '취소' ? '예약 취소' : '승인 대기'}</span>
        <h3>{current.status === '확정' ? '상담예약이 확정되었습니다.' : current.status === '취소' ? '상담예약이 취소되었습니다.' : '학원에서 신청 내용을 확인하고 있습니다.'}</h3>
        <p>{current.status === '확정' ? '아래 일정에 맞춰 방문해 주세요.' : current.status === '취소' ? '새로운 일정으로 다시 신청할 수 있습니다.' : '승인 전에는 예약이 확정된 상태가 아닙니다.'}</p>
      </div>
      <p className="booking-result__date"><strong>{current.date} · {current.time}</strong></p>
      <button type="button" className="booking-secondary" disabled={busy} onClick={refreshStatus}>{checkingStatus ? '승인 상태 확인 중…' : '승인 상태 확인'}</button>
      <p className="booking-result__feedback" role="status" aria-live="polite">{statusFeedback}</p>
      <p>예약번호: {current.id}</p>
      {current.status === '취소' ? <button type="button" className="booking-secondary" disabled={busy} onClick={() => {saveBooking(null);setCurrent(null);setStatusFeedback('');setMessage('');setTime('');setAvailability(null);setLoading(true);setRevision(value=>value+1)}}>새 상담 신청</button> : <button type="button" className="booking-secondary" onClick={cancel} disabled={busy}>예약 취소</button>}
      <p>이 창에서 예약을 취소할 수 있습니다. 창을 닫은 뒤 변경이 필요하면 학원으로 연락해 주세요.</p>
    </div> : <>
      <div className="booking-steps">
      <fieldset className="booking-step" disabled={busy}><legend>01 날짜와 시간</legend>
        <BookingCalendar value={date} onChange={value => { if(value === date) return; setDate(value); setTime(''); setAvailability(null); setMessage(''); setLoading(bookingEnabled) }} />
        <p className="consultation-note">일요일 및 공휴일 제외 · 학원 승인 후 확정</p>
        {date && <div className="booking-times" role="group" aria-label="상담 시간">{(availability?.slots || (availability?.times || []).map(item=>({time:item,available:true}))).map(item => <button key={item.time} type="button" disabled={!item.available} aria-pressed={time === item.time} onClick={() => setTime(item.time)}>{item.time}{!item.available?' · 선택 불가':''}</button>)}</div>}
        {loading && <p role="status">예약 가능한 시간을 확인하고 있습니다.</p>}
        {bookingEnabled && date && !loading && !availability && <button type="button" className="booking-secondary" onClick={() => { setLoading(true); setMessage(''); setRevision(value => value + 1) }}>시간 다시 확인</button>}
        {availability && !availability.times.length && <p role="status">{availability.holiday ? '공휴일은 상담을 운영하지 않습니다.' : availability.closed ? '상담을 운영하지 않는 날입니다.' : '예약 가능한 시간이 없습니다.'}</p>}
        {time && <p className="booking-selection">{date} · {time}</p>}
      </fieldset>
      <fieldset className="booking-step" disabled={busy}><legend>02 예약자 정보</legend>
        <div className="reservation-fields">
          <label htmlFor="reservation-name">학부모 이름 (필수)<input id="reservation-name" name="name" autoComplete="name" required maxLength={40} pattern=".*\S.*" /></label>
          <label htmlFor="reservation-phone">휴대폰 번호 (필수)<input id="reservation-phone" name="phone" type="tel" autoComplete="tel" inputMode="numeric" required maxLength={13} placeholder="010-0000-0000" value={phone} onChange={event => { const digits=event.target.value.replace(/\D/g,'').slice(0,11); setPhone(digits.length>7?`${digits.slice(0,3)}-${digits.slice(3,7)}-${digits.slice(7)}`:digits.length>3?`${digits.slice(0,3)}-${digits.slice(3)}`:digits) }} /></label>
          <label htmlFor="reservation-grade">학생 학년 (필수)<select id="reservation-grade" name="grade" required defaultValue=""><option value="" disabled>학년 선택</option>{grades.map(grade => <option key={grade}>{grade}</option>)}</select></label>
        </div>
        <label htmlFor="reservation-message">상담 내용 (선택)<textarea id="reservation-message" name="note" rows={3} maxLength={1000} placeholder="현재 진도와 상담할 내용을 적어 주세요." /></label>
        <input type="hidden" name="website" defaultValue="" />
        <details className="reservation-privacy"><summary>개인정보 수집·이용 안내</summary><p>수집 항목: 학부모 이름·연락처·학생 학년·예약 일정·선택 입력한 상담 내용. 목적: 상담예약 및 중복 신청 방지. 보유 기간: 상담 완료 후 1년(취소 시 취소일로부터 1년). 동의를 거부할 수 있으나 예약이 제한됩니다.</p></details>
        <label className="reservation-consent"><input type="checkbox" name="privacy" required />개인정보 수집·이용에 동의합니다. (필수)</label>
      </fieldset>
      </div>
      <button className="consultation-action" type="submit" disabled={!bookingEnabled || !time || !availability?.times.includes(time) || busy}>{busy ? '신청 접수 중…' : '상담 신청'}</button>
    </>}
    <p ref={resultRef} tabIndex={-1} role="status" aria-live="polite">{message}</p>
  </form>
}
