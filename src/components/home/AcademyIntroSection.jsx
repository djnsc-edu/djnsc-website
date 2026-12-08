import academyIntroData from '../../data/academyIntroData'
import AcademyIntroCard from '../cards/AcademyIntroCard'
import './AcademyIntroSection.css'

const MARQUEE_ITEMS = Array.from({ length: 16 }, (_, i) => i)

export default function AcademyIntroSection() {
  return (
    <section className="academy-intro" id="home-learning">
      <div className="academy-intro__overlay" aria-hidden="true" />

      {/* 미세한 빨간 필름 그레인 */}
      <div className="academy-intro__grain" aria-hidden="true" />

      {/* 수직 마퀴 텍스트 — AOS 제외 */}
      <div className="academy-intro__marquee" aria-hidden="true">
        <div className="academy-intro__marquee-track">
          {MARQUEE_ITEMS.map(i => (
            <span key={i} className="academy-intro__marquee-text">
              Challenge Today. Achieve Tomorrow.
            </span>
          ))}
        </div>
      </div>

      <div className="academy-intro__inner">
        {/* 왼쪽 콘텐츠 */}
        <div className="academy-intro__left">
          <p className="academy-intro__label" data-aos="fade-right">체계적 학습 관리</p>
          <h2 className="academy-intro__title" data-aos="fade-right" data-aos-delay="100">
            이해할 때까지,<br />끝까지 관리합니다.
          </h2>
          <p className="academy-intro__desc" data-aos="fade-right">과제 제출에서 끝나지 않습니다.<br />스스로 풀어보고, 틀린 원인을 분석하고,<br />다음 문제에 적용하는 단계까지 하나의 과정으로 관리합니다.</p>
        </div>

        {/* 오른쪽 카드 목록 — wrapper div로 AOS 분리 */}
        <div className="academy-intro__right">
          {academyIntroData.map((item) => (
            <div key={item.id}>
              <AcademyIntroCard {...item} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
