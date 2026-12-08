import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'

function service() {
  const requests=[]
  class Clock extends Date { static now() { return Date.parse('2026-09-10T10:30:00+09:00') } }
  const source=fs.readFileSync(new URL('./bookingService.js',import.meta.url),'utf8').replace("import.meta.env.VITE_BOOKING_SCRIPT_URL", "'https://script.google.com/macros/s/test/exec'").replaceAll('export ', '')
  const context=vm.createContext({Date:Clock,URLSearchParams,AbortSignal,fetch:(url,options)=>new Promise(resolve=>requests.push({url,options,resolve:data=>resolve({ok:true,json:async()=>({ok:true,data})})}))})
  vm.runInContext(source,context)
  return {call:context.bookingCall,requests}
}
const snapshot={days:[{date:'2026-10-01',full:false,closed:false,holiday:false,availability:{times:['10:00'],slots:[{time:'10:00',available:true}],duration:60}}]}

test('calendar and time selection share one request and reuse the recent monthly snapshot',async()=>{
  const s=service()
  const calendar=s.call('bookingCalendar',{month:'2026-10'})
  const times=s.call('bookingAvailability',{date:'2026-10-01'})
  assert.equal(s.requests.length,1)
  s.requests[0].resolve(snapshot)
  await calendar; assert.equal((await times).times[0],'10:00')
  assert.equal((await s.call('bookingAvailability',{date:'2026-10-01'})).times[0],'10:00')
  assert.equal(s.requests.length,1)
})

test('an old in-flight snapshot cannot overwrite or remove a newer request after a write',async()=>{
  const s=service(), old=s.call('bookingCalendar',{month:'2026-10'})
  const write=s.call('cancelBooking',{id:'id',token:'token'})
  s.requests[1].resolve({cancelled:true});await write
  const fresh=s.call('bookingCalendar',{month:'2026-10'})
  s.requests[0].resolve(snapshot);await old
  const shared=s.call('bookingCalendar',{month:'2026-10'})
  assert.equal(s.requests.length,3)
  const changed={days:[]}
  s.requests[2].resolve(changed)
  assert.equal(await fresh,changed);assert.equal(await shared,changed)
  assert.equal(await s.call('bookingCalendar',{month:'2026-10'}),changed)
})

test('writes invalidate snapshots and status is always fetched',async()=>{
  const s=service(), first=s.call('bookingCalendar',{month:'2026-10'})
  s.requests[0].resolve(snapshot);await first
  const write=s.call('cancelBooking',{id:'id',token:'token'})
  s.requests[1].resolve({cancelled:true});await write
  const second=s.call('bookingCalendar',{month:'2026-10'})
  assert.equal(s.requests.length,3);s.requests[2].resolve(snapshot);await second
  for(let i=0;i<2;i++) {
    const status=s.call('bookingStatus',{id:'id',token:'token'})
    assert.equal(s.requests.length,4+i);s.requests[3+i].resolve({status:'확정'});await status
  }
})
