import { Link } from 'react-router-dom'
import {
  FiBarChart2,
  FiBookOpen,
  FiCheckCircle,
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
import './CoursesOlympiadPage.css'
import { courses } from '../data/academyContent'

const heroTabs = courses.map(course => ({ label: course.name, to: `/courses/${course.id}`, active: course.id === 'olympiad' }))

const contests = courses.find(course => course.id === 'olympiad').topics.map(([name, desc],i) => ({badge:'0'+(i+1),name,desc,tone:'blue'}))

const achievements = []

const processSteps = [
  { icon: <FiSearch />, title: '실력 진단', description: '현재 학습 경험과 목표를 확인하고 준비 방향을 안내합니다.' },
  { icon: <FiCpu />, title: '문제 분석', description: '입력·출력·조건·제한 사항을 구분하고, 바로 코드를 작성하기 전에 해결 구조를 먼저 정리합니다.' },
  { icon: <FiCode />, title: '알고리즘 설계·구현', description: '문제에 적합한 알고리즘을 선택하고, 학생이 직접 설계한 해결 방법을 코드로 구현합니다.' },
  { icon: <FiRefreshCw />, title: '채점·오답 복습', description: '풀이 결과를 검토하고 문제해결 과정을 돌아봅니다.' },
]

const curriculum = contests.map(item=>({badge:item.badge,step:'학습 영역',label:item.name,tone:'blue',points:[item.desc]}))

const operations = [{icon:<FiUser />,number:'01',title:'수준별 맞춤 학습',description:'학생의 현재 수준과 목표를 확인합니다.'},{icon:<FiMonitor />,number:'02',title:'프로그래밍',description:'해법을 코드로 정확하게 구현합니다.'},{icon:<FiBookOpen />,number:'03',title:'알고리즘',description:'문제를 구조화하고 효율적인 해법을 찾습니다.'},{icon:<FiBarChart2 />,number:'04',title:'문제해결',description:'분석부터 해결까지 사고 과정을 훈련합니다.'},{icon:<FiUsers />,number:'05',title:'KOI 대비',description:'대회 유형과 심화 문제를 학습합니다.'},{icon:<FiVideo />,number:'06',title:'수강 방식 확인',description:'수업 일정과 온라인 참여 가능 여부는 문의해 주세요.'}]

export default function CoursesOlympiadPage() {
  return (
    <div className="courses-olympiad-page">
      <SubPageHero
        eyebrow="교육과정"
        title="정보올림피아드"
        tabs={heroTabs}
      />

      <div className="subpage-breadcrumb">
        <div className="subpage-breadcrumb__inner">
          <FiHome />
          <Link to="/">홈</Link>
          <IoChevronForward className="subpage-breadcrumb__chevron" />
          <span>교육과정</span>
          <IoChevronForward className="subpage-breadcrumb__chevron" />
          <strong>정보올림피아드</strong>
        </div>
      </div>

      <div className="courses-olympiad-page__body">

        {/* ── 인트로 ── */}
        <section className="co-intro" aria-labelledby="olympiad-intro-title">
          <div className="co-intro__lead" data-aos="fade-up">
            <p className="co-kicker">알고리즘 실력은 문제를 많이 푼다고 완성되지 않습니다</p>
            <h2 id="olympiad-intro-title">정답이 아니라 문제를 해결하는 힘을 기릅니다.</h2>
          </div>
          <div className="co-intro__body">
            <div className="co-intro__copy" data-aos="fade-up" data-aos-delay="150">
              <p>
                정보올림피아드는 단순한 코딩 대회가 아닙니다. 주어진 문제를 정확하게 분석하고,
                적절한 알고리즘을 설계하고, 제한 시간과 메모리 안에서 구현하는 능력을 평가합니다.
              </p>
              <p>
                문법을 알고 있는 것과 대회 문제를 해결하는 것은 전혀 다른 단계입니다.
                현재 수준과 목표를 확인하고 학습 방향을 살펴봅니다.
              </p>
            </div>
            <p className="co-intro__callout" data-aos="fade-up" data-aos-delay="250">
              정보올림피아드 준비의 핵심은 정답 코드를 외우는 것이 아니라
              새로운 문제를 해결하는 힘을 기르는 것입니다.
            </p>
          </div>
        </section>

        {/* ── 실적 ── */}
        <section className="co-achievements-section" aria-labelledby="achievement-title">
          <div className="co-achievements-section__inner">
            <p className="co-achievements-section__label" data-aos="fade-up">Track Record</p>
            <h2 id="achievement-title" data-aos="fade-up" data-aos-delay="80">결과로 검증된 알고리즘 교육</h2>
            <div className="co-achievements" data-aos="fade-up" data-aos-delay="180">
              {achievements.length === 0 && <p>공개할 수상 실적을 확인 중입니다.</p>}
              {achievements.map((item) => (
                <div key={item.label} className="co-achievement__item">
                  <strong>{item.value}</strong>
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── 주요 학습 영역 ── */}
        <section className="co-section" aria-labelledby="contest-title">
          <div className="co-section__head" data-aos="fade-up">
            <span>Competition</span>
            <h2 id="contest-title">주요 대회</h2>
          </div>
          <div className="co-contests">
            {contests.map((contest, index) => (
              <article
                key={contest.badge}
                className={`co-contest__card co-contest__card--${contest.tone}`}
                data-aos="fade-up"
                data-aos-delay={index * 80}
              >
                <em className="co-contest__badge">{contest.badge}</em>
                <h3>{contest.name}</h3>
                <p>{contest.desc}</p>
              </article>
            ))}
          </div>
        </section>

        {/* ── 대회 준비 과정 ── */}
        <section className="co-section" aria-labelledby="process-title">
          <div className="co-section__head" data-aos="fade-up">
            <span>Learning Flow</span>
            <h2 id="process-title">대회 준비 과정</h2>
          </div>
          <div className="co-process">
            {processSteps.map((step, index) => (
              <article
                key={step.title}
                className="co-process__item"
                data-aos="fade-up"
                data-aos-delay={index * 120}
              >
                <div className="co-process__icon">
                  {step.icon}
                  <em>{String(index + 1).padStart(2, '0')}</em>
                </div>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </article>
            ))}
          </div>
          <p className="co-note" data-aos="fade-up">
            <FiBarChart2 />
            문제 분석 → 알고리즘 설계 → 구현 → 채점 → 오류 수정, 이 과정을 반복하며 실력을 높입니다.
          </p>
        </section>

        {/* ── 교육과정 구성 ── */}
        <section className="co-section" aria-labelledby="curriculum-title">
          <div className="co-section__head" data-aos="fade-up">
            <span>Curriculum</span>
            <h2 id="curriculum-title">단계별 커리큘럼</h2>
          </div>
          <div className="co-curriculum">
            {curriculum.map((item, index) => (
              <article
                key={item.badge}
                className={`co-curriculum__card co-curriculum__card--${item.tone}`}
                data-aos="fade-up"
                data-aos-delay={index * 90}
              >
                <span>{item.badge}</span>
                <strong>{item.step}</strong>
                <em>{item.label}</em>
                <ul>
                  {item.points.map((point) => (
                    <li key={point}>
                      <FiCheckCircle />
                      {point}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
          <p className="co-curriculum__caption" data-aos="fade-up" data-aos-delay="100">
            학생의 현재 수준과 목표 대회를 기준으로 시작 단계를 결정합니다.
          </p>
        </section>

        {/* ── 수업 운영 방식 ── */}
        <section className="co-section co-section--operation" aria-labelledby="operation-title">
          <div className="co-section__head" data-aos="fade-up">
            <span>Operation</span>
            <h2 id="operation-title">수업 운영 방식</h2>
            <p>학생의 현재 실력과 목표 대회에 맞는 개별 수업으로 문제 해결 능력을 체계적으로 키워갑니다.</p>
          </div>
          <div className="co-operation">
            {operations.map((item, index) => (
              <article
                key={item.number}
                className="co-operation__card"
                data-aos="fade-up"
                data-aos-delay={index * 80}
              >
                <div className="co-operation__icon" aria-hidden="true">{item.icon}</div>
                <strong>{item.number}</strong>
                <h3>{item.title}</h3>
                <span />
                <p>{item.description}</p>
              </article>
            ))}
          </div>
          <p className="co-note co-note--operation" data-aos="fade-up">
            <FiBarChart2 />
            세부 진도와 수강 일정은 상담에서 확인해 주세요.
          </p>
        </section>

      </div>
    </div>
  )
}
