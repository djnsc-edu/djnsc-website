import { useSearchParams } from 'react-router-dom'
import { FiHome } from 'react-icons/fi'
import SubPageHero from '../components/common/SubPageHero'
import './ConsultationPage.css'
import { courses } from '../data/academyContent'
import ConsultationForm from '../components/ConsultationForm'

const heroTabs = [
  { label: '입학 대상·절차', to: '/admissions' },
  { label: '상담예약', to: '/consultation', active: true },
]

export default function ConsultationPage() {
  const [searchParams] = useSearchParams()
  const selectedCourse = courses.find(course => course.id === searchParams.get('course'))
  return (
    <div className="consultation-page">
      <SubPageHero eyebrow="입학 안내" title="상담예약" tabs={heroTabs} />
      <div className="subpage-breadcrumb">
        <div className="subpage-breadcrumb__inner">
          <FiHome aria-hidden="true" />
          <span>입학 안내</span>
          <span className="subpage-breadcrumb__chevron">&gt;</span>
          <strong>상담예약</strong>
        </div>
      </div>
      <section className="consultation-content" aria-labelledby="consultation-heading">
        <div>
          <div className="consultation-intro">
            {selectedCourse && <p className="ds-eyebrow">관심 과정: {selectedCourse.name}</p>}
            <h2 id="consultation-heading">상담은 사전 예약제로 진행되며, 온라인 예약을 통해 편리하게 신청하실 수 있습니다.</h2>
            <p className="consultation-note">※ 기재하신 연락처로 담당자가 전화드리면 통화 후 예약이 확정됩니다.<br />당일 상담은 꼭 전화로 예약해 주시기 바랍니다.</p>
          </div>
          <ConsultationForm />
        </div>
      </section>
    </div>
  )
}
