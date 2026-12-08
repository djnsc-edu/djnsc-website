import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  FiAward,
  FiBarChart2,
  FiBookOpen,
  FiCheckCircle,
  FiClock,
  FiCode,
  FiCpu,
  FiHome,
  FiMonitor,
  FiRefreshCw,
  FiSearch,
  FiUser,
  FiUsers,
  FiVideo,
} from 'react-icons/fi'
import { IoChevronForward } from 'react-icons/io5'
import SubPageHero from '../components/common/SubPageHero'
import './CoursesGiftedPage.css'
import { courses } from '../data/academyContent'

const heroTabs = courses.map(course => ({ label: course.name, to: `/courses/${course.id}`, active: course.id === 'gifted' }))

const schools = courses.find(course => course.id === 'gifted').topics.map(([name, summary]) => ({ name, summary, points: [summary] }))

const processSteps = [{icon:<FiSearch />,title:'현재 수준 확인',description:'학년과 학습 경험, 목표를 살펴봅니다.'},{icon:<FiCpu />,title:'심화 개념',description:'수학·과학의 개념을 깊이 이해합니다.'},{icon:<FiCode />,title:'문제해결',description:'배운 개념을 심화 문제에 적용합니다.'},{icon:<FiRefreshCw />,title:'목표별 준비',description:'목표 학교의 전형에 맞춰 준비합니다.'}]

const curriculum = [{badge:'MATH',step:'학습 영역',label:'수학',title:'최상위 심화와 문제해결',tone:'green'},{badge:'SCIENCE',step:'학습 영역',label:'과학',title:'심화 개념과 융합 문제',tone:'blue'},{badge:'ADMISSION',step:'준비 방향',label:'입시',title:'학교별 전형에 맞춘 준비',tone:'purple'}]

const operations = [{icon:<FiUser />,number:'01',title:'수준별 맞춤 학습',description:'학생의 수준과 목표를 확인합니다.'},{icon:<FiClock />,number:'02',title:'수업 일정 확인',description:'반별 시간표는 상담에서 확인해 주세요.'},{icon:<FiMonitor />,number:'03',title:'정보 역량 연계',description:'알고리즘과 정보올림피아드 학습을 연결합니다.'},{icon:<FiBookOpen />,number:'04',title:'수학·과학 심화',description:'심화 개념과 문제해결을 함께 학습합니다.'},{icon:<FiUsers />,number:'05',title:'학교별 전형 준비',description:'진학 목표에 맞는 준비 방향을 안내합니다.'},{icon:<FiVideo />,number:'06',title:'수강 방식 확인',description:'온라인 참여 가능 여부는 학원에 문의해 주세요.'}]

export default function CoursesGiftedPage() {
  const [activeSchool, setActiveSchool] = useState(schools[0])

  return (
    <div className="courses-gifted-page">
      <SubPageHero
        eyebrow="교육과정"
        title="영재고·과학고"
        tabs={heroTabs}
      />

      <div className="subpage-breadcrumb">
        <div className="subpage-breadcrumb__inner">
          <FiHome />
          <Link to="/">홈</Link>
          <IoChevronForward className="subpage-breadcrumb__chevron" />
          <span>교육과정</span>
          <IoChevronForward className="subpage-breadcrumb__chevron" />
          <strong>영재고·과학고</strong>
        </div>
      </div>

      <div className="courses-gifted-page__body">
        <section className="cg-intro" aria-labelledby="gifted-intro-title">
          <div className="cg-intro__lead" data-aos="fade-up">
            <p className="cg-kicker">수학·과학·정보를 연결해 준비합니다</p>
            <h2 id="gifted-intro-title">문법 암기가 아니라<br />문제 해결력을 준비합니다.</h2>
          </div>
          <div className="cg-intro__body">
            <div className="cg-intro__copy" data-aos="fade-up"><p>수학·과학·정보의 심화 개념을 이해하고 문제해결 역량을 기릅니다.</p><p>목표 학교의 전형 특성에 맞춰 학습 방향을 살펴봅니다.</p></div>
            <p className="cg-intro__callout" data-aos="fade-up" data-aos-delay="250">
              입학 전 준비해야 하는 것은 문법 암기가 아니라
              스스로 문제를 해결하는 능력입니다.
            </p>
          </div>
        </section>

        <section className="cg-section" aria-labelledby="school-feature-title">
          <div className="cg-section__head" data-aos="fade-up">
            <span>Learning Areas</span>
            <h2 id="school-feature-title">영역별 학습 내용</h2>
          </div>

          <div className="cg-school-card" data-aos="fade-up" data-aos-delay="120">
            <div className="cg-school-tabs" role="group" aria-label="학습 영역 선택">
              {schools.map((school) => (
                <button
                  key={school.name}
                  type="button"
                  className={school.name === activeSchool.name ? 'is-active' : ''}
                  onClick={() => setActiveSchool(school)}
                  
                  aria-pressed={school.name === activeSchool.name}
                >
                  {school.name}
                </button>
              ))}
            </div>

            <div className="cg-school-panel">
              <article>
                <div className="cg-school-panel__icon" aria-hidden="true">
                  <FiAward />
                </div>
                <div>
                  <h3>{activeSchool.name}</h3>
                  <p>{activeSchool.summary}</p>
                </div>
              </article>

              <aside>
                <strong>주요 학습 내용</strong>
                <ul>
                  {activeSchool.points.map((point) => (
                    <li key={point}>
                      <FiCheckCircle />
                      {point}
                    </li>
                  ))}
                </ul>
              </aside>
            </div>
          </div>
        </section>

        <section className="cg-section" aria-labelledby="process-title">
          <div className="cg-section__head" data-aos="fade-up">
            <span>Learning Flow</span>
            <h2 id="process-title">문제 해결 학습 과정</h2>
          </div>

          <div className="cg-process">
            {processSteps.map((step, index) => (
              <article key={step.title} className="cg-process__item" data-aos="fade-up" data-aos-delay={index * 120}>
                <div className="cg-process__icon">
                  {step.icon}
                  <em>{String(index + 1).padStart(2, '0')}</em>
                </div>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </article>
            ))}
          </div>

          <p className="cg-note" data-aos="fade-up">
            <FiBarChart2 />
            심화 개념과 문제해결 역량을 함께 기릅니다.
          </p>
        </section>

        <section className="cg-section" aria-labelledby="curriculum-title">
          <div className="cg-section__head" data-aos="fade-up">
            <span>Curriculum</span>
            <h2 id="curriculum-title">교육과정 구성</h2>
          </div>

          <div className="cg-curriculum">
            {curriculum.map((item, index) => (
              <article key={item.badge} className={`cg-curriculum__card cg-curriculum__card--${item.tone}`} data-aos="fade-up" data-aos-delay={index * 130}>
                <span>{item.badge}</span>
                <strong>{item.step}</strong>
                <em>{item.label}</em>
                <h3>{item.title}</h3>
              </article>
            ))}
          </div>

          <p className="cg-curriculum__caption" data-aos="fade-up" data-aos-delay="200">
            학습 영역과 준비 순서는 현재 수준과 진학 목표에 따라 안내합니다.
          </p>
        </section>

        <section className="cg-section cg-section--operation" aria-labelledby="operation-title">
          <div className="cg-section__head" data-aos="fade-up">
            <span>Operation</span>
            <h2 id="operation-title">수업 운영 방식</h2>
            <p>
              학생의 현재 실력과 목표에 맞는 개별 수업으로 문제 해결 능력을 체계적으로 키워갑니다.
            </p>
          </div>

          <div className="cg-operation">
            {operations.map((item, index) => (
              <article key={item.number} className="cg-operation__card" data-aos="fade-up" data-aos-delay={index * 80}>
                <div className="cg-operation__icon" aria-hidden="true">{item.icon}</div>
                <strong>{item.number}</strong>
                <h3>{item.title}</h3>
                <span />
                <p>{item.description}</p>
              </article>
            ))}
          </div>

          <p className="cg-note cg-note--operation" data-aos="fade-up">
            <FiBarChart2 />
            세부 진도와 수강 일정은 상담에서 확인해 주세요.
          </p>
        </section>
      </div>
    </div>
  )
}
