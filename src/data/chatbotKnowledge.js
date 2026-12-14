import { consultationKakaoUrl } from './academyConfig'

const answer = (topic, text, label, href) => ({ topic, text, ...(href ? { link: { label, href } } : {}) })

export function getChatbotReply(input, previousTopic) {
  const value = input.normalize('NFKC').toLowerCase().replace(/\s/g, '').replace(/초등(?:학교)?([1-6])학년/g, '초$1').replace(/중학교([1-3])학년/g, '중$1').replace(/고등학교([1-3])학년/g, '고$1')
  if (/영어|english|국어|사회|역사|중국어|일본어/.test(value) && !/수리논술|수학논술/.test(value)) return answer('subject-check', '현재 도성학원에서 안내하는 중심 과정은 수학입니다. 질문하신 과목의 별도 수업 운영 여부는 등록된 정보에서 확인되지 않아 개설되어 있다고 안내드리기 어렵습니다. 상담에서 해당 과목의 개설 여부를 확인해 주세요.', '과목 개설 문의', consultationKakaoUrl)
  if (/취소|변경/.test(value) && /예약|상담|날짜|시간/.test(value)) return answer('booking', '상담 일정 변경·취소는 카카오톡 채널 채팅으로 문의해 주세요. 이 채팅에서는 예약 내역을 조회하거나 변경할 수 없습니다.', '카카오톡 상담', consultationKakaoUrl)
  if (/수강료|학원비|비용|가격|얼마|할인|환불/.test(value)) return answer('fees', '수강료와 환불 조건은 수강 과정에 따라 확인이 필요합니다. 현재 챗봇에는 확정된 금액이 등록되어 있지 않습니다. 희망 과정과 학년을 상담에서 말씀해 주세요.', '카카오톡 상담', consultationKakaoUrl)
  if (/주차|셔틀|차량|픽업/.test(value)) return answer('location', '주차 지원과 통학 차량 운영 여부는 확인이 필요합니다. 방문 상담을 문의하실 때 함께 여쭤봐 주세요.', '카카오톡 상담', consultationKakaoUrl)
  if (/위치|주소|어디|오시는길|찾아가/.test(value)) return answer('location', '도성학원은 서울 서초구 서초중앙로33길 7(반포동 50-5)에 있습니다. 상담 방문은 사전 예약 후 진행됩니다.', '오시는 길', '/about/location')
  if (/개강|시간표|몇시|요일|주말|공휴일|일정|상담시간/.test(value)) return /상담|예약/.test(value) || previousTopic === 'booking'
    ? answer('booking', '상담은 카카오톡 채널 채팅으로 문의해 주세요. 운영 시간은 월~토 오전 10시~오후 4시이며 일요일·공휴일은 제외됩니다. 가능한 방문 일정은 채팅으로 안내해 드립니다.', '카카오톡 상담', consultationKakaoUrl)
    : answer('schedule', '개강 일정은 개강소식 게시판에서 확인할 수 있습니다. 반별 수업 요일과 시간표는 별도 안내가 필요합니다. 상담 시간과 수업 시간표는 서로 다릅니다.', '개강소식 보기', '/notice/start')
  if (/예약|상담|문의|연락|전화/.test(value)) return answer('booking', '상담은 카카오톡 채널 채팅으로 안내해 드립니다. 아래 버튼으로 채팅을 열어 희망 과정·학년과 방문 가능한 시간을 남겨 주시면 담당자가 일정을 안내합니다.', '카카오톡 상담', consultationKakaoUrl)
  if (/숙제|과제|오답|자습|보충|따라|어려워|못해|재수업/.test(value)) return answer('management', '숙제 확인 → 테스트 → 개념 설명과 풀이 첨삭 → 오답 정리 → 누적 확인 순서로 학습을 점검합니다. 부족한 부분은 재수업·추가 과제·재평가로 확인하는 방식입니다. 자습반과 숙제 관리도 준비하고 있으며, 학생별 적용 방식과 운영 일정은 상담에서 안내합니다.', '수업 관리 보기', '/#home-learning')
  if (/차이|비교|둘중|어떤반|무슨반/.test(value)) return answer('comparison', '영재반은 KMO 등 경시 수학과 영재학교 입시를 위한 사고력·논증에 집중합니다. 의대반은 고등 수학을 바탕으로 내신·평가원·수능 문제 해결력을 기릅니다. 반 선택은 이름보다 현재 학습 수준과 목표를 함께 살펴보는 것이 좋습니다.', '두 과정 비교', '/courses')
  if (/[0-9]+(?:살|세)|몇살|몇세|나이|연령|몇학년|언제부터다|언제부터보내|다닐수|다녀도|보내도|유치|미취학|초[1-3]|[1-3]학년/.test(value)) return answer('admission-age', '대표 공통과정은 초등학교 4학년부터 시작하며, 초5·초6·중학생도 신규 입학이 가능합니다. 입학 테스트로 학습 수준에 맞는 반을 안내합니다. 초4보다 어린 학생의 입학 가능 여부는 별도 확인이 필요합니다. 현재 몇 학년인지 알려주시면 해당 입학 안내를 이어 드릴게요.', '입학 대상 확인', '/admissions')
  if (previousTopic === 'admission-age' && /^(?:지금|현재|아이는|우리애는)?(?:초등학교|초등|초|중학교|중|고등학교|고)?[4-6](?:학년)?(?:이에요|예요|입니다|이요|요)?[.!?]*$/.test(value)) return answer('admission', '초등 고학년 학생도 신규 입학이 가능합니다. 학년만으로 진도를 정하지 않고 입학 테스트를 통해 현재 학습 수준을 확인합니다. 상담에서 지금 공부하는 과정과 희망 목표를 함께 말씀해 주세요.', '입학 절차 확인', '/admissions')
  if (/입학|입원|신규|등록|들어갈|입테|테스트|선행수준|초[4-6]|중[1-3]|초등|중학생/.test(value)) return answer('admission', '초등·중등 신규 입학이 가능합니다. 초5·초6·중학생도 입학 테스트를 통해 현재 학습 수준에 맞는 반을 안내받을 수 있습니다. 필요한 선행 범위와 시험 일정은 희망 과정에 따라 상담에서 확인해 주세요. 고등학생은 수능·수리논술 대비를 상담할 수 있습니다.', '입학안내', '/admissions')
  if (/영재|kmo|올림피아드|과학고/.test(value)) return answer('gifted', '영재반은 정수론·조합·기하·대수 등 경시 수학을 공부하며, 풀이를 논리적으로 설명하는 연습을 합니다. KMO와 과학 올림피아드 학습, 영재학교 입시 대비로 이어집니다. 학년별 내용은 교육과정에서 확인해 주세요.', '영재반 교육과정', '/courses?view=gifted')
  if (/의대|수능|고등|고[1-3]|수리논술|내신/.test(value)) return answer('medical', '의대반은 고등 수학의 개념·유형·심화 학습을 거쳐 고교 내신, 평가원, 수능 기출을 반복하며 실전력을 기릅니다. 고등학생 대상 수능·수리논술 대비도 상담 가능합니다. 의대 진학을 보장하는 과정은 아닙니다.', '의대반 교육과정', '/courses?view=medical')
  if (/원장|강사|선생|학력|카이스트|kaist|누가/.test(value)) return answer('teachers', '대표원장 구경호(KAIST 전기및전자공학부), 원장 구본수(KAIST 수리과학과)가 수학 심화 교육을 맡습니다. 원장 중심 수업과 풀이 첨삭, 수업 자료 연구가 도성의 교육 방향입니다. 상세 소개에서 담당 분야를 확인해 주세요.', '원장 소개', '/about/teachers')
  if (/과정|수업|수학|커리큘럼|프로그램/.test(value)) return answer('courses', '도성의 교육과정은 공통과정과 영재반·의대반으로 구성됩니다. 공통과정에서 수학의 기반을 다지고, 영재반은 경시·영재학교 대비, 의대반은 고교 수학·대입 실전에 집중합니다. “두 반의 차이” 또는 “입학 테스트”를 물어보셔도 됩니다.', '전체 교육과정', '/courses')
  if (/자세|더알|더설명|그반|그과정/.test(value) && ['gifted', 'medical'].includes(previousTopic)) return getChatbotReply(previousTopic === 'gifted' ? '영재반' : '의대반')
  if (/안녕|반가|감사|고마/.test(value)) return answer('hello', '반갑습니다. 도성학원 챗봇입니다. 교육과정, 입학, 수업 관리, 상담예약을 안내해 드릴게요. 어떤 내용이 궁금하신가요?')
  return answer('unknown', '질문의 뜻을 정확히 이해하지 못했습니다. “영재반과 의대반 차이”, “초6도 입학 가능한가요?”, “숙제 관리는 어떻게 하나요?”처럼 궁금한 내용을 구체적으로 적어 주세요. 확인되지 않은 운영 정보는 상담에서 안내받을 수 있습니다.', '카카오톡 상담', consultationKakaoUrl)
}
