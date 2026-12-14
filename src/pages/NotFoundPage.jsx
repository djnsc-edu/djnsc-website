import { Link } from 'react-router-dom'
import SubPageHero from '../components/common/SubPageHero'
import { consultationKakaoUrl } from '../data/academyConfig'
import './ComingSoonPage.css'

export default function NotFoundPage() {
  return (
    <div className="coming-soon-page">
      <SubPageHero eyebrow="404" title="페이지를 찾을 수 없습니다" />
      <div className="coming-soon">
        <p className="coming-soon__desc">주소가 변경되었거나 존재하지 않는 페이지입니다.</p>
        <Link to="/" className="coming-soon__btn">홈으로 돌아가기</Link>
        <a href={consultationKakaoUrl} className="consultation-course-link" target="_blank" rel="noopener noreferrer">상담 안내 보기</a>
      </div>
    </div>
  )
}
