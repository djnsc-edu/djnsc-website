export const academyConfig = {
  onlineClassUrl: '',
  // 유튜브 채널(@djnsc-edu) ID. VITE_YOUTUBE_API_KEY가 설정되면 이 채널 최신 영상을 자동으로 불러옵니다.
  youtubeChannelId: 'UCiy9ot4UGxbBzWYm_0v3Uvw',
  // 홈 'INFO SESSION — 도성학원 미리 살펴보기' 섹션. 위 자동 로딩 실패 시 쓰는 정적 폴백 목록.
  seminars: [
    { id: 'storm', videoId: 'RC73vJxUXmY', title: '학생 연구 발표 — 자율주행 악천후 시뮬레이터 STORM', description: '도성수학학원 학생 프로젝트 발표', youtubeUrl: 'https://www.youtube.com/watch?v=RC73vJxUXmY' },
    { id: 'amc8', videoId: 'pUsp4_6886w', title: 'AMC 8 Prep 1회차', description: '연산 순서 · 정수의 개수 · 단위 변환', youtubeUrl: 'https://www.youtube.com/watch?v=pUsp4_6886w' },
    { id: 'geometry-vector', videoId: 'IuM94fCUECo', title: '기하와 벡터 — 직선의 방정식 개념강의', description: '교재: 개념원리', youtubeUrl: 'https://www.youtube.com/watch?v=IuM94fCUECo' },
    { id: 'final-calc', videoId: 'fB20MnLguyc', title: '2027 파이널 미적 12회', description: '수능 대비 미적분 실전', youtubeUrl: 'https://www.youtube.com/watch?v=fB20MnLguyc' },
    { id: 'sungdae-elem', videoId: 'eFWrvdq8rmo', title: '성대경시 초등부 25번 풀이', description: '이 문제, 풀 수 있나요?', youtubeUrl: 'https://www.youtube.com/watch?v=eFWrvdq8rmo' },
    { id: 'kjmo-2025', videoId: 'r7UXOcHTu8c', title: '2025 KJMO 2번 문제 풀이', description: '한국주니어수학올림피아드', youtubeUrl: 'https://www.youtube.com/watch?v=r7UXOcHTu8c' },
  ],
  address: '',
  consultation: {
    phone: '',
    hours: '',
    kakaoUrl: 'http://pf.kakao.com/_xfETmX/chat',
  },
  allowRegistration: true,
}

export const consultationPhoneHref = academyConfig.consultation.phone
  ? `tel:${academyConfig.consultation.phone.replace(/[^+0-9]/g, '')}`
  : null

// 상담은 카카오톡 채널 채팅으로 안내합니다. 사이트 전역의 '상담예약' 링크가 이 주소를 사용합니다.
export const consultationKakaoUrl = academyConfig.consultation.kakaoUrl
