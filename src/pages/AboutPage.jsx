import { Link } from 'react-router-dom'
import {
  FiArrowUpRight,
  FiBookOpen,
  FiHome,
  FiShield,
  FiStar,
} from 'react-icons/fi'
import aboutCtaImage from '../assets/about-cta-3d.webp'
import BrandMark from '../components/BrandMark'
import brandLogo from '../assets/doseong-logo.jpg'
import SubPageHero from '../components/common/SubPageHero'
import './AboutPage.css'



const tabs = [
  { label: '학원 소개', to: '/about/intro', active: true },
  { label: '강사진 소개', to: '/about/teachers' },
  { label: '수상 실적', to: '/about/awards' },
  { label: '오시는 길', to: '/about/location' },
]

const values = [
  {
    icon: <FiBookOpen />,
    title: 'EDUCATIONAL EXCELLENCE',
    description: '오랜 교육 경험과 검증된 학습 시스템으로 학생들의 확실한 성장과 성취를 만듭니다.',
  },
  {
    icon: <FiStar />,
    title: 'INNOVATIVE PROGRAM',
    description: '변화하는 교육 트렌드에 맞춘 독창적이고 효과적인 커리큘럼을 꾸준히 연구합니다.',
  },
  {
    icon: <FiShield />,
    title: 'TRUST & INTEGRITY',
    description: '학생과 학부모가 믿고 맡길 수 있는 정직하고 투명한 교육 환경을 약속합니다.',
  },
]

export default function AboutPage() {
  return (
    <div className="about-page">
      <SubPageHero eyebrow="학원 소개" title="도성수학학원" tabs={tabs} />

      <div className="subpage-breadcrumb">
        <div className="subpage-breadcrumb__inner">
          <FiHome aria-hidden="true" />
          <span>학원 소개</span>
          <span className="subpage-breadcrumb__chevron">&gt;</span>
          <strong>도성수학학원</strong>
        </div>
      </div>

      <section className="about-intro">
        <div className="about-intro__inner">
          <header className="about-intro__heading" data-aos="fade-up">
            <p>개념 이해에서 깊이 있는 문제해결까지</p>
            <h2>도성수학학원</h2>
          </header>

          <div className="about-intro__story">
            <figure className="about-intro__portrait" data-aos="fade-right">
              <BrandMark logo={brandLogo} showName={false} />
              <figcaption>
                <span>도성수학학원</span>
                <strong>미래를 만드는 교육</strong>
              </figcaption>
            </figure>

            <div className="about-intro__copy" data-aos="fade-left"><p className="about-intro__lead">학생의 목표에 맞춰 배움을 연결합니다.</p><p>도성수학학원은 초4~초5 공통 집중선행으로 수학의 기반을 쌓고, 초6부터 영재반과 의대반으로 학습 방향을 나눕니다.</p><p>구경호 대표원장과 구본수 원장이 수업을 설계하고 지도합니다. 심화 개념을 이해하고 풀이의 논리를 설명하는 역량을 함께 기릅니다.</p><p>영재반은 영재학교·올림피아드를, 의대반은 의대·최상위 대입을 준비합니다. 학생의 성취도와 적성을 평가해 학습 경로를 조정합니다.</p></div>
          </div>

          <div className="about-values">
            {values.map((value, index) => (
              <article
                key={value.title}
                className="about-values__card"
                data-aos="fade-up"
                data-aos-delay={index * 100}
              >
                <span className="about-values__icon">{value.icon}</span>
                <h3>{value.title}</h3>
                <p>{value.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        className="about-cta"
        style={{ '--about-cta-image': `url("${aboutCtaImage}")` }}
      >
        <div className="about-cta__inner" data-aos="fade-up">
          <p className="about-cta__eyebrow">도성수학학원</p>
          <h2>도성수학학원이 만들어가는<br />교육의 미래</h2>
          <p>학원의 교육 철학과 특별한 교육과정을 확인해 보세요.</p>
          <Link to="/courses" className="about-cta__link">
            교육과정 바로가기
            <FiArrowUpRight aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  )
}
