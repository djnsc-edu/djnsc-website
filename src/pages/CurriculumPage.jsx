import { useSearchParams } from 'react-router-dom'
import { FiHome } from 'react-icons/fi'
import SubPageHero from '../components/common/SubPageHero'
import { curriculumLevels } from '../data/curriculum'
import './CurriculumPage.css'

export default function CurriculumPage() {
  const [searchParams] = useSearchParams()
  const page = curriculumLevels.find(item => item.id === searchParams.get('view')) || curriculumLevels[0]
  const heroTabs = curriculumLevels.map(level => ({ label: level.label, to: level.path, active: level.id === page.id }))

  return (
    <div className="curriculum">
      <SubPageHero eyebrow="교육과정" title={page.title} tabs={heroTabs} />

      <div className="subpage-breadcrumb">
        <div className="subpage-breadcrumb__inner">
          <FiHome aria-hidden="true" />
          <span>교육과정</span>
          <span className="subpage-breadcrumb__chevron">&gt;</span>
          <strong>{page.label}</strong>
        </div>
      </div>

      <div className="cp-container cp-container--center">
        <div className="cp-body">
          <div className="cp-placeholder">
            <h2>{page.title}</h2>
            <p>{page.description}</p>
            <p className="cp-placeholder__note">상세 교육과정을 준비 중입니다.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
