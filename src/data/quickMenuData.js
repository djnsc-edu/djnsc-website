import { academyConfig, consultationKakaoUrl } from './academyConfig'
const quickMenuData = [
  { id: 'consultation', type: 'kakao', label: '상담예약', href: consultationKakaoUrl },
  { id: 'chatbot', type: 'chatbot', label: '챗봇', action: 'chatbot' },
  { id: 'youtube', type: 'youtube', label: '유튜브', href: 'https://www.youtube.com/@djnsc-edu' },
  { id: 'blog', type: 'blog', label: '블로그', href: academyConfig.blogUrl || 'https://blog.naver.com/djnsc' },
]
export default quickMenuData

