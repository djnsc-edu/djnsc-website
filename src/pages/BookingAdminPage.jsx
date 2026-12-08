import SubPageHero from '../components/common/SubPageHero'
import './ConsultationPage.css'

export default function BookingAdminPage() {
  return <div className="consultation-page"><SubPageHero title="상담 예약 관리" /><div className="booking-admin">
    <h2>예약 관리 시트</h2>
    <p>예약 담당자 Google 계정의 드라이브에서 ‘도성학원 상담예약 관리’ 시트를 열어 주세요.</p>
    <a className="consultation-action" href="https://docs.google.com/spreadsheets/d/1TnwKVlwQkft2rwcB4BR5WGbghqFCrdzfJj_kTXl-QkM" target="_blank" rel="noopener noreferrer">예약 관리 시트 열기</a>
    <ol className="consultation-checklist">
      <li><strong>신청 승인·취소</strong><span>‘예약’ 시트 J열의 ‘승인대기’를 ‘확정’으로 변경하면 승인됩니다. ‘취소’로 변경하면 해당 시간이 다시 열립니다. 승인대기 중에도 시간은 확보됩니다.</span></li>
      <li><strong>운영 시간 변경</strong><span>‘운영설정’에서 시작·종료 시간을 수정합니다. 상담은 1시간 간격이며 일요일은 휴무입니다.</span></li>
      <li><strong>추가 휴무 등록</strong><span>‘추가휴무’에 날짜를 입력합니다. 기존 예약은 자동으로 취소되지 않습니다.</span></li>
    </ol>
    <p>승인 후 학부모에게 별도로 연락해 주세요. 문자·이메일은 자동 발송되지 않습니다. 학부모도 신청 화면의 ‘승인 상태 확인’으로 확인할 수 있습니다.</p>
    <p>예약 시트는 담당자에게만 공유해 주세요. 학부모의 개인정보는 이 페이지에 표시되지 않습니다.</p>
  </div></div>
}

