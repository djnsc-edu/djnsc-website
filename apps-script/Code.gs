const TZ = 'Asia/Seoul';
const HEADERS = ['예약번호','신청시각','상담일','시작시간','종료시각','학부모이름','연락처','학년','상담내용','상태','중복요청키','취소키해시','보관만료','동의버전'];
function configureStatusDropdown() {
  const book=SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID'));
  const sheet=book.getSheetByName('예약');
  const rule=SpreadsheetApp.newDataValidation().requireValueInList(['승인대기','확정','취소'],true).setAllowInvalid(false).setHelpText('승인대기 → 확정으로 선택하면 예약이 승인됩니다. 취소 시 시간이 다시 열립니다.').build();
  sheet.getRange('J2:J').setDataValidation(rule);
  console.log('예약 상태 드롭다운 적용 완료');
}
function setup() {
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty('SHEET_ID')) { console.log('관리 시트: https://docs.google.com/spreadsheets/d/' + props.getProperty('SHEET_ID')); return; }
  const book = SpreadsheetApp.create('도성학원 상담예약 관리');
  book.setSpreadsheetTimeZone(TZ);
  const rows = book.getSheets()[0]; rows.setName('예약'); rows.appendRow(HEADERS); rows.setFrozenRows(1); rows.getRange('A:N').setNumberFormat('@');
  const config = book.insertSheet('운영설정');
  config.getRange('B:B').setNumberFormat('@'); config.getRange(1,1,6,2).setValues([['설정','값'],['시작시간','10:00'],['종료시간','16:00'],['상담분','60'],['예약가능일수','30'],['접수활성','예']]); config.setFrozenRows(1);
  const closed = book.insertSheet('추가휴무'); closed.appendRow(['날짜 (YYYY-MM-DD)','사유']); closed.getRange('A:A').setNumberFormat('@'); closed.setFrozenRows(1);
  const guide = book.insertSheet('사용안내');
  guide.getRange(1,1,9,1).setValues([['도성학원 예약 관리'],['운영설정 B열에서 운영시간·상담분(30/60)·접수활성(예/아니오)을 변경하세요.'],['추가휴무에 YYYY-MM-DD 날짜를 한 줄에 하나씩 입력합니다. 공휴일은 Google 대한민국 휴일 달력으로 제외됩니다.'],['예약 시트 상태를 확정→취소로 바꾸면 시간이 다시 열립니다. 다른 열은 수정하지 마세요.'],['시간·휴무 변경은 기존 예약을 자동 취소하지 않습니다. 학부모에게 별도로 연락하세요.'],['한 연락처당 예정 예약 1건입니다. 문자 인증은 없으므로 번호 소유자를 인증하지는 않습니다.'],['새 예약은 이 시트에서 확인합니다. 이메일·문자 알림은 발송하지 않습니다.'],['개인정보 포함 시트입니다. 링크 공개를 켜지 말고 담당자만 공유하세요.'],['상담 종료 또는 취소 후 1년이 지난 예약은 매일 자동 삭제됩니다.']]); guide.setColumnWidth(1,850);
  props.setProperties({SHEET_ID:book.getId(),TOKEN_SECRET:Utilities.getUuid()+Utilities.getUuid()});
  ScriptApp.newTrigger('purgeExpired').timeBased().everyDays(1).atHour(3).inTimezone(TZ).create();
  console.log('관리 시트: '+book.getUrl());
}
function iso_(date) { return Utilities.formatDate(date,TZ,'yyyy-MM-dd'); }
function validDate_(date) { return typeof date==='string' && /^\d{4}-\d{2}-\d{2}$/.test(date) && !isNaN(Date.parse(date+'T00:00:00+09:00')) && iso_(new Date(date+'T00:00:00+09:00'))===date; }
function settings_() {
  const book=SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID'));
  const config=Object.fromEntries(book.getSheetByName('운영설정').getDataRange().getDisplayValues().slice(1));
  const time=v=>/^([01]\d|2[0-3]):[0-5]\d$/.test(v);
  if(!time(config['시작시간'])||!time(config['종료시간'])||config['시작시간']>=config['종료시간']||![30,60].includes(Number(config['상담분']))) throw Error('운영 시간 설정을 확인 중입니다.');
  const horizon=Number(config['예약가능일수']);
  if(!Number.isInteger(horizon)||horizon<1||horizon>90) throw Error('예약 기간 설정을 확인 중입니다.');
  const closed=book.getSheetByName('추가휴무').getDataRange().getDisplayValues().slice(1).map(r=>r[0]).filter(Boolean);
  if(!closed.every(validDate_)) throw Error('휴무일 설정을 확인 중입니다.');
  return {book,start:config['시작시간'],end:config['종료시간'],duration:60,horizon,closed,enabled:config['접수활성']==='예'};
}
function holidays_(year) {
  const cache=CacheService.getScriptCache(), key='holidays-'+year;
  const stored=cache.get(key); if(stored) return JSON.parse(stored);
  try {
    const url='https://calendar.google.com/calendar/ical/ko.south_korea.official%23holiday%40group.v.calendar.google.com/public/basic.ics';
    const response=UrlFetchApp.fetch(url,{muteHttpExceptions:true});
    if(response.getResponseCode()!==200) throw Error('fetch');
    const dates=[...response.getContentText().matchAll(/DTSTART;VALUE=DATE:(\d{4})(\d{2})(\d{2})/g)].map(m=>m[1]+'-'+m[2]+'-'+m[3]);
    const filtered=[...new Set(dates.filter(d=>d.startsWith(year+'-')))];
    if(filtered.length<10) throw Error('calendar incomplete');
    cache.put(key,JSON.stringify(filtered),3600); return filtered;
  } catch(e) { throw Error('공휴일 정보를 확인하지 못했습니다. 잠시 후 다시 시도해 주세요.'); }
}
function records_(book) { const sheet=book.getSheetByName('예약'); return sheet.getLastRow()>1 ? sheet.getRange(2,1,sheet.getLastRow()-1,HEADERS.length).getDisplayValues():[]; }
function checkDate_(date,cfg) {
  if(!validDate_(date)||date<iso_(new Date())||date>iso_(new Date(Date.now()+cfg.horizon*86400000))) throw Error('선택한 날짜는 예약할 수 없습니다.');
}
function availability_(date,cfg,rows,holidays) {
  checkDate_(date,cfg);
  const holiday=holidays.includes(date), closed=cfg.closed.includes(date)||new Date(date+'T12:00:00+09:00').getUTCDay()===0||!cfg.enabled;
  if(holiday||closed) return {times:[],duration:cfg.duration,holiday,closed};
  const minutes=t=>Number(t.slice(0,2))*60+Number(t.slice(3));
  const times=[],slots=[];
  for(let m=minutes(cfg.start);m+cfg.duration<=minutes(cfg.end);m+=cfg.duration) {
    const time=String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
    const start=Date.parse(date+'T'+time+':00+09:00'),end=start+cfg.duration*60000;
    const available=start>Date.now()&&!rows.some(r=>['승인대기','확정'].includes(r[9])&&r[2]===date&&Date.parse(r[2]+'T'+r[3]+':00+09:00')<end&&Number(r[4])>start);
    slots.push({time,available}); if(available) times.push(time);
  }
  return {times,slots,duration:cfg.duration,holiday:false,closed:false};
}
function json_(value) { return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON); }
function publicError_(error) {
  const known=['운영 시간 설정을 확인 중입니다.','예약 기간 설정을 확인 중입니다.','휴무일 설정을 확인 중입니다.','공휴일 정보를 확인하지 못했습니다. 잠시 후 다시 시도해 주세요.','선택한 날짜는 예약할 수 없습니다.','입력 내용이 너무 깁니다.','신청 내용을 확인해 주세요.','예약자 정보를 확인해 주세요.','지원하지 않는 요청입니다.','예약 요청이 많습니다. 잠시 후 다시 시도해 주세요.','예약 정보를 확인할 수 없습니다.','시작된 상담은 학원으로 문의해 주세요.','취소된 요청입니다. 다시 신청해 주세요.','해당 연락처에 예약된 상담이 있습니다. 기존 예약을 취소한 후 다시 신청해 주세요.','선택한 시간은 예약할 수 없습니다. 다른 시간을 선택해 주세요.'];
  return known.includes(error.message)?error.message:'예약 처리 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.';
}
function doGet(e) {
  try {
    const cfg=settings_();
    if(e.parameter.month) {
      const month=e.parameter.month;
      if(!/^\d{4}-\d{2}$/.test(month)||!validDate_(month+'-01')) throw Error('선택한 날짜는 예약할 수 없습니다.');
      const today=iso_(new Date()),last=iso_(new Date(Date.now()+cfg.horizon*86400000));
      if(month<today.slice(0,7)||month>last.slice(0,7)) throw Error('선택한 날짜는 예약할 수 없습니다.');
      const rows=records_(cfg.book),holidays=holidays_(month.slice(0,4)),days=[];
      for(let day=1;day<=31;day++) {
        const date=month+'-'+String(day).padStart(2,'0');
        if(!validDate_(date)||date<today||date>last) continue;
        const available=availability_(date,cfg,rows,holidays);
        days.push({date,closed:available.closed,holiday:available.holiday,full:!available.closed&&!available.holiday&&available.times.length===0,...(e.parameter.slots==='1'?{availability:available}:{})});
      }
      return json_({ok:true,data:{days}});
    }
    const date=e.parameter.date;checkDate_(date,cfg);return json_({ok:true,data:availability_(date,cfg,records_(cfg.book),holidays_(date.slice(0,4)))});
  }
  catch(error) { return json_({ok:false,error:publicError_(error)}); }
}
function digest_(text) { return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,text)); }
function token_(id) { return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(id,PropertiesService.getScriptProperties().getProperty('TOKEN_SECRET'))); }
function safe_(value) { return /^[=+\-@\t\r]/.test(value)?"'"+value:value; }
function expires_(millis) { const d=new Date(millis);d.setFullYear(d.getFullYear()+1);return d.getTime(); }
function doPost(e) {
  let lock;
  try {
    const raw=e.parameter.payload||''; if(raw.length>5000) throw Error('입력 내용이 너무 깁니다.');
    const data=JSON.parse(raw);
    if(data.website) throw Error('신청 내용을 확인해 주세요.');
    if(data.action==='status') {
      if(typeof data.id!=='string'||typeof data.token!=='string'||data.token.length>100) throw Error('예약 정보를 확인할 수 없습니다.');
      const book=SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID'));
      const hash=digest_(data.token), row=records_(book).find(r=>r[0]===data.id&&r[11]===hash);
      if(!row) throw Error('예약 정보를 확인할 수 없습니다.');
      return json_({ok:true,data:{status:row[9]}});
    }
    if(data.action==='book') {
      if(!validDate_(data.date)) throw Error('선택한 날짜는 예약할 수 없습니다.');
      if(typeof data.name!=='string'||!data.name.trim()||data.name.length>40||typeof data.phone!=='string'||!/^010\d{8}$/.test(data.phone)||!/^(초[1-6]|중[1-3]|고[1-3])$/.test(data.grade)||typeof data.note!=='string'||data.note.length>1000||data.consent!==true||!/^[a-f0-9-]{36}$/.test(data.requestId)) throw Error('예약자 정보를 확인해 주세요.');
    } else if(data.action!=='cancel') throw Error('지원하지 않는 요청입니다.');
    const holiday=data.action==='book'?holidays_(data.date.slice(0,4)):[];
    lock=LockService.getScriptLock(); if(!lock.tryLock(20000)) throw Error('예약 요청이 많습니다. 잠시 후 다시 시도해 주세요.');
    const book=SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID'));
    const sheet=book.getSheetByName('예약'),rows=records_(book);
    if(data.action==='cancel') {
      if(typeof data.id!=='string'||typeof data.token!=='string'||data.token.length>100) throw Error('예약 정보를 확인할 수 없습니다.');
      const hash=digest_(data.token), index=rows.findIndex(r=>r[0]===data.id&&r[11]===hash);
      if(index<0) throw Error('예약 정보를 확인할 수 없습니다.');
      const row=rows[index];
      if(row[9]==='취소') return json_({ok:true,data:{cancelled:true}});
      if(Date.parse(row[2]+'T'+row[3]+':00+09:00')<=Date.now()) throw Error('시작된 상담은 학원으로 문의해 주세요.');
      sheet.getRange(index+2,10).setValue('취소');sheet.getRange(index+2,13).setValue(String(expires_(Date.now())));SpreadsheetApp.flush();
      return json_({ok:true,data:{cancelled:true}});
    }
    const latest=settings_();
    checkDate_(data.date,latest);
    const prior=rows.find(r=>r[10]===data.requestId&&r[6].replace(/^'/,'')===data.phone);
    if(prior) { if(!['승인대기','확정'].includes(prior[9])) throw Error('취소된 요청입니다. 다시 신청해 주세요.');return json_({ok:true,data:{id:prior[0],date:prior[2],time:prior[3],token:token_(prior[0]),status:prior[9]}}); }
    if(rows.some(r=>r[6].replace(/^'/,'')===data.phone&&['승인대기','확정'].includes(r[9])&&Number(r[4])>Date.now())) throw Error('해당 연락처에 예약된 상담이 있습니다. 기존 예약을 취소한 후 다시 신청해 주세요.');
    if(!availability_(data.date,latest,rows,holiday).times.includes(data.time)) throw Error('선택한 시간은 예약할 수 없습니다. 다른 시간을 선택해 주세요.');
    const id=Utilities.getUuid(),token=token_(id),end=Date.parse(data.date+'T'+data.time+':00+09:00')+latest.duration*60000;
    sheet.appendRow([id,new Date().toISOString(),data.date,data.time,String(end),safe_(data.name.trim()),"'"+data.phone,data.grade,safe_(data.note),'승인대기',data.requestId,digest_(token),String(expires_(end)),'2026-09-free']); SpreadsheetApp.flush();
    return json_({ok:true,data:{id,date:data.date,time:data.time,token,status:'승인대기'}});
  } catch(error) { return json_({ok:false,error:publicError_(error)}); }
  finally { if(lock&&lock.hasLock()) lock.releaseLock(); }
}
function purgeExpired() {
  const lock=LockService.getScriptLock();lock.waitLock(20000);
  try {const book=SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID')),sheet=book.getSheetByName('예약'),rows=records_(book);for(let i=rows.length-1;i>=0;i--) if(Number(rows[i][12])>0&&Number(rows[i][12])<=Date.now()) sheet.deleteRow(i+2);}
  finally {lock.releaseLock();}
}
