import { Link } from 'react-router-dom'
import { FiSearch, FiBookOpen, FiGitBranch, FiHome } from 'react-icons/fi'
import SubPageHero from '../components/common/SubPageHero'
import { consultationKakaoUrl } from '../data/academyConfig'
import './CurriculumPage.css'

const heroTabs = [
  { label: '입학 대상·절차', to: '/admissions', active: true },
  { label: '상담예약', to: consultationKakaoUrl, external: true },
]

export default function AdmissionsPage() {
  return <div className="curriculum">
    <SubPageHero eyebrow="입학 안내" title="입학 대상·절차" tabs={heroTabs} />
    <div className="subpage-breadcrumb">
      <div className="subpage-breadcrumb__inner">
        <FiHome aria-hidden="true" />
        <span>입학 안내</span>
        <span className="subpage-breadcrumb__chevron">&gt;</span>
        <strong>입학 대상·절차</strong>
      </div>
    </div>
    <div className="cp-container"><div className="cp-body">
      <section>
        <div className="cp-heading"><h2>입학 대상</h2><p>초등학생부터 고등학생까지 신규 입학이 가능합니다.</p></div>
        <div className="cp-admission-courses">
          <article><span className="cp-icon"><FiBookOpen aria-hidden="true" /></span><h3>초·중등 과정</h3><p>공통 집중선행 · 영재반 · 의대반</p></article>
          <article><span className="cp-icon"><FiSearch aria-hidden="true" /></span><h3>고등 과정</h3><p>수능 수학 · 수리논술 대비</p></article>
        </div>
        <div className="cp-route-links"><Link to="/courses">초·중등 교육과정 보기 →</Link></div>
      </section>
      <section className="cp-section">
        <div className="cp-heading"><h2>입학 안내 절차</h2></div>
        <ol className="cp-flow">
          {[{ icon: FiBookOpen, title: '상담 문의' }, { icon: FiSearch, title: '입학 테스트' }, { icon: FiGitBranch, title: '반 배치 안내' }].map(({ icon: Icon, title }, index) => <li key={title}><span className="cp-icon"><Icon aria-hidden="true" /></span><span className="cp-step-label">0{index + 1}</span><h3>{title}</h3></li>)}
        </ol>
        <div className="cp-admission-action"><a className="ds-button" href={consultationKakaoUrl} target="_blank" rel="noopener noreferrer">상담예약 →</a></div>
      </section>
    </div></div>
  </div>
}


