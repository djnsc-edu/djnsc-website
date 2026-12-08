import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import fs from 'node:fs'
import crypto from 'node:crypto'

const RealDate = globalThis.Date
const fixedNow = RealDate.parse('2026-09-10T10:30:00+09:00')
class Date extends RealDate { constructor(...args) { super(...(args.length ? args : [fixedNow])) } static now() { return fixedNow } }
const source = fs.readFileSync(new URL('./Code.gs', import.meta.url), 'utf8')
function server() {
  const rows = []
  const calls = { settings: 0, locks: 0 }
  let locked = false
  const date = offset => new Date(Date.now() + 9 * 3600000 + offset * 86400000).toISOString().slice(0,10)
  const holiday = date(4)
  const config = [['설정','값'],['시작시간','10:00'],['종료시간','16:00'],['상담분','30'],['예약가능일수','30'],['접수활성','예']]
  const sheet = {
    getLastRow: () => rows.length + 1,
    getRange: (row,col,count) => ({getDisplayValues: () => rows.slice(row-2,row-2+count), setValue: value => { assert.ok(locked); rows[row-2][col-1] = value }}),
    appendRow: row => { assert.ok(locked); rows.push(row.map(x => String(x).replace(/^'/,''))) },
  }
  const book = {getSheetByName: name => name === '예약' ? sheet : {getDataRange: () => ({getDisplayValues: () => { calls.settings++; return name === '운영설정' ? config : [['날짜','사유']] }})}}
  const context = vm.createContext({
    console, Date,
    SpreadsheetApp: {openById: () => book, flush: () => assert.ok(locked)},
    PropertiesService: {getScriptProperties: () => ({getProperty: key => key === 'SHEET_ID' ? 'private-sheet' : 'test-secret'})},
    CacheService: {getScriptCache: () => ({get: () => JSON.stringify([holiday])})},
    ContentService: {MimeType:{JSON:'json'}, createTextOutput: text => ({setMimeType: () => JSON.parse(text)})},
    LockService: {getScriptLock: () => ({tryLock: () => {calls.locks++; locked=true; return true}, hasLock: () => locked, releaseLock: () => {locked=false}})},
    Utilities: {
      formatDate: d => new Date(d.getTime()+9*3600000).toISOString().slice(0,10),
      getUuid: () => crypto.randomUUID(),
      computeDigest: (_,s) => crypto.createHash('sha256').update(s).digest(),
      computeHmacSha256Signature: (s,key) => crypto.createHmac('sha256',key).update(s).digest(),
      base64EncodeWebSafe: b => Buffer.from(b).toString('base64url'), DigestAlgorithm:{SHA_256:'sha256'},
    },
  })
  vm.runInContext(source,context)
  const payload = (extra={}) => ({action:'book',date:date(1),time:'10:00',name:'연결확인 테스트',phone:'01000000000',grade:'초5',note:'테스트',consent:true,requestId:crypto.randomUUID(),...extra})
  const post = data => context.doPost({parameter:{payload:JSON.stringify(data)}})
  return {context,rows,date,holiday,payload,post,config,calls}
}

test('status reads no operating settings and does not wait for the write lock', () => {
  const s=server(), {data}=s.post(s.payload())
  s.calls.settings=0; s.calls.locks=0
  assert.equal(s.post({action:'status',id:data.id,token:data.token}).data.status,'승인대기')
  assert.equal(s.calls.settings,0)
  assert.equal(s.calls.locks,0)
})

test('monthly slot snapshot includes availability without exposing reservation data', () => {
  const s=server()
  s.post(s.payload())
  const result=s.context.doGet({parameter:{month:'2026-09',slots:'1'}})
  const day=result.data.days.find(day=>day.date===s.date(1))
  assert.equal(day.availability.slots[0].available,false)
  assert.deepEqual(Object.keys(day.availability).sort(),['closed','duration','holiday','slots','times'])
})

test('date selection exposes 6 slots, ends before 16:00, contains no personal data', () => {
  const s=server(), result=s.context.doGet({parameter:{date:s.date(1)}})
  assert.equal(result.ok,true); assert.equal(result.data.times.length,6); assert.equal(result.data.times.at(-1),'15:00')
  assert.deepEqual(Object.keys(result.data).sort(),['closed','duration','holiday','slots','times'])
})
test('holidays and past dates cannot be booked', () => {
  const s=server(); assert.equal(s.context.doGet({parameter:{date:s.holiday}}).data.times.length,0)
  assert.equal(s.post(s.payload({date:s.holiday})).ok,false)
  assert.equal(s.post(s.payload({date:s.date(0)})).ok,false)
})
test('one phone cannot reserve a second date, and one slot cannot reserve two phones', () => {
  const s=server(); assert.equal(s.post(s.payload()).ok,true)
  assert.match(s.post(s.payload({date:s.date(2)})).error,/연락처/)
  assert.match(s.post(s.payload({phone:'01000000001'})).error,/시간/)
  assert.equal(s.rows.length,1)
})
test('retry with same request id returns original booking and cancellation token', () => {
  const s=server(), input=s.payload(), first=s.post(input), second=s.post(input)
  assert.deepEqual(second,first); assert.equal(s.rows.length,1)
})
test('cancellation rejects an invalid token and reopens a slot only after authorized cancellation', () => {
  const s=server(), {data}=s.post(s.payload())
  assert.equal(s.post({action:'cancel',id:data.id,token:'invalid'}).ok,false)
  assert.equal(s.rows[0][9],'승인대기')
  assert.equal(s.post({action:'cancel',id:data.id,token:data.token}).ok,true)
  assert.equal(s.rows[0][9],'취소')
  assert.equal(s.post(s.payload()).ok,true)
})
test('duration changes preserve overlaps with existing reservations', () => {
  const s=server(); s.config[3][1]='60'; assert.equal(s.post(s.payload()).ok,true)
  s.config[3][1]='30'
  const times=s.context.doGet({parameter:{date:s.date(1)}}).data.times
  assert.equal(times.includes('10:00'),false); assert.equal(times.includes('10:30'),false); assert.equal(times.includes('11:00'),true)
})
test('Sunday is closed; today excludes elapsed starts; pending blocks slots and status requires token', () => {
  const s=server()
  assert.equal(s.context.doGet({parameter:{date:'2026-09-13'}}).data.closed,true)
  assert.equal(s.post(s.payload({date:'2026-09-13'})).ok,false)
  const today=s.context.doGet({parameter:{date:s.date(0)}}).data
  assert.equal(today.times.includes('10:00'),false)
  assert.equal(today.times.includes('11:00'),true)
  const {data}=s.post(s.payload())
  assert.equal(data.status,'승인대기')
  const slots=s.context.doGet({parameter:{date:s.date(1)}}).data.slots
  assert.equal(slots.find(slot=>slot.time==='10:00').available,false)
  assert.equal(s.post({action:'status',id:data.id,token:'invalid'}).ok,false)
  s.rows[0][9]='확정'
  assert.equal(s.post({action:'status',id:data.id,token:data.token}).data.status,'확정')
})
test('monthly calendar marks full days, excludes holidays, and reopens cancelled slots', () => {
  const s=server()
  const created=[]
  for(let hour=10;hour<16;hour++) {
    const result=s.post(s.payload({time:`${hour}:00`,phone:`010000000${hour}`}))
    assert.equal(result.ok,true)
    created.push(result.data)
  }
  const calendar=()=>s.context.doGet({parameter:{month:'2026-09'}})
  const full=calendar()
  assert.equal(full.ok,true)
  assert.equal(full.data.days.find(day=>day.date===s.date(1)).full,true)
  assert.equal(full.data.days.find(day=>day.date==='2026-09-13').closed,true)
  assert.equal(full.data.days.find(day=>day.date===s.holiday).full,false)
  assert.deepEqual(Object.keys(full.data.days[0]).sort(),['closed','date','full','holiday'])
  s.post({action:'cancel',id:created[0].id,token:created[0].token})
  assert.equal(calendar().data.days.find(day=>day.date===s.date(1)).full,false)
  assert.equal(s.context.doGet({parameter:{month:'2025-01'}}).ok,false)
})
test('validation rejects invalid phone, missing consent and malformed requests without disclosing internals', () => {
  const s=server(); assert.equal(s.post(s.payload({phone:'123'})).ok,false)
  assert.equal(s.post(s.payload({consent:false})).ok,false)
  assert.equal(s.context.doPost({parameter:{payload:'{'}}).ok,false)
  assert.equal(s.context.publicError_(new Error('private-sheet secret')), '예약 처리 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.')
  assert.equal(s.context.safe_('=IMPORTXML("x")'), '\'=IMPORTXML("x")')
})

