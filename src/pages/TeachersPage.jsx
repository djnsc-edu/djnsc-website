import { FiHome } from 'react-icons/fi'
import SubPageHero from '../components/common/SubPageHero'
import { teacherData } from '../data/teacherData'
import './TeachersPage.css'

const tabs = [
  { label: '학원 소개', to: '/about/intro' },
  { label: '강사진 소개', to: '/about/teachers', active: true },
  { label: '수상 실적', to: '/about/awards' },
  { label: '오시는 길', to: '/about/location' },
]

export default function TeachersPage() {
  return (
    <div className="teachers-page">
      <SubPageHero eyebrow="학원 소개" title="강사진 소개" tabs={tabs} />

      <div className="subpage-breadcrumb">
        <div className="subpage-breadcrumb__inner">
          <FiHome aria-hidden="true" />
          <span>학원 소개</span>
          <span className="subpage-breadcrumb__chevron">&gt;</span>
          <strong>강사진 소개</strong>
        </div>
      </div>

      <section className="teachers-list">
        <div className="teachers-list__heading" data-aos="fade-up">
          <p>EXPERT FACULTY</p>
          <h2>학생의 가능성을 발견하는<br />도성학원의 원장진</h2>
        </div>

        <div className="teachers-grid">
          {teacherData.map((teacher, index) => (
            <article
              key={teacher.id}
              className="teacher-card"
              tabIndex="0"
              data-aos="fade-up"
              data-aos-delay={(index % 2) * 100}
            >
              {teacher.image ? <img src={teacher.image} alt={`${teacher.name} ${teacher.role}`} className="teacher-card__photo" loading="lazy" /> : <div className="teacher-card__photo teacher-card__photo--pending" aria-hidden="true"><span>{teacher.name}</span></div>}

              <div className="teacher-card__content">
                <p className="teacher-card__field">{teacher.field}</p>
                <div className="teacher-card__name">
                  <h3>{teacher.name}</h3>
                  <span>{teacher.role}</span>
                </div>
                <div className="teacher-card__career">
                  {teacher.career.map((career) => <p key={career}>{career}</p>)}
                </div>
                {teacher.email && <a href={`mailto:${teacher.email}`} className="teacher-card__email">{teacher.email}</a>}
                <div className="teacher-card__campuses">
                  {teacher.campuses.map((campus) => <span key={campus}>{campus}</span>)}
                </div>
              </div>

              <div hidden={!teacher.message} className="teacher-card__overlay" aria-hidden="true">
                <span>도성학원 원장진</span>
                <p>{teacher.message}</p>
                <strong>{teacher.name} {teacher.role}</strong>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
