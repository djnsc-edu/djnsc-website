import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Autoplay, EffectFade } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/effect-fade'
import './MainVisual.css'

import slide1 from '../assets/hero_slide1.webp'
import slide2 from '../assets/hero_slide2.webp'
import slide3 from '../assets/hero_slide3.webp'
import slide4 from '../assets/hero_slide4.webp'
import slide5 from '../assets/hero_slide5.webp'
import slide1m from '../assets/hero_slide1_m.webp'
import slide2m from '../assets/hero_slide2_m.webp'
import slide3m from '../assets/hero_slide3_m.webp'
import slide4m from '../assets/hero_slide4_m.webp'
import slide5m from '../assets/hero_slide5_m.webp'

const slides = [
 { src:slide1,mobileSrc:slide1m,theme:'light',align:'left',objectPosition:'right center',eyebrow:'도성학원 · 수학 심화 교육',title:'깊이 풀고,\n다음 단계로.',desc:'초등 심화에서 영재학교·최상위권 대입까지\n스스로 풀어내는 실력을 쌓습니다.',path:'/courses',cta:'교육 과정 살펴보기' },
 { src:slide4,mobileSrc:slide4m,theme:'dark',align:'left',objectPosition:'center 85%',eyebrow:'초등부',title:'지금의 학습에 맞춘\n다음 단계의 수학',desc:'초등 심화에서 중등·공통수학까지\n단계별 해결력을 확인하며 나아갑니다.',path:'/courses',cta:'초등부 과정' },
 { src:slide2,mobileSrc:slide2m,theme:'dark',align:'left',objectPosition:'center 30%',eyebrow:'중등부',title:'수학과 과학을\n더 깊이 있게',desc:'KMO와 과학 올림피아드 심화부터\n학교별 영재학교 입시까지 준비합니다.',path:'/courses?view=middle',cta:'중등부 과정' },
 { src:slide3,mobileSrc:slide3m,theme:'dark',align:'right',objectPosition:'center center',eyebrow:'고등부',title:'고교 과정에서\n대입 실전까지',desc:'고등 수학의 기반을 완성하고\n내신·평가원·수능 실전으로 이어갑니다.',path:'/courses?view=high',cta:'고등부 과정' },
 { src:slide5,mobileSrc:slide5m,theme:'dark',align:'right',objectPosition:'center center',eyebrow:'학습 진단',title:'배움을 점검하고\n다음 방향을 찾다',desc:'종합 배치평가와 3개월 재평가로\n학생의 성취도와 진로를 살펴봅니다.',path:'/courses',cta:'진단·배치 안내' },
]

const dispatchTheme = (swiper) => {
  const theme = slides[swiper.realIndex]?.theme ?? 'dark'
  window.__slideTheme = theme // 늦게 마운트되는 컴포넌트가 읽을 수 있도록 보존
  window.dispatchEvent(new CustomEvent('header-theme', { detail: { theme } }))
}

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default function MainVisual() {
  const swiperRef = useRef(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const [fillKey, setFillKey] = useState(0)
  // 기본 자동재생(5초). 단, 모션 감소를 선호하는 사용자는 정지 상태로 시작.
  const [isPlaying, setIsPlaying] = useState(() => !prefersReducedMotion())

  const handlePrev = () => {
    if (!swiperRef.current) return
    swiperRef.current.slidePrev()
    if (isPlaying) swiperRef.current.autoplay.start()
  }

  const handleNext = () => {
    if (!swiperRef.current) return
    swiperRef.current.slideNext()
    if (isPlaying) swiperRef.current.autoplay.start()
  }

  const togglePlay = () => {
    if (!swiperRef.current) return
    if (isPlaying) {
      swiperRef.current.autoplay.stop()
      setIsPlaying(false)
    } else {
      swiperRef.current.autoplay.start()
      setIsPlaying(true)
    }
  }

  return (
    <section className="main-visual">
      <div className="main-visual__slider-wrap">
        <Swiper
          modules={[Autoplay, EffectFade]}
          slidesPerView={1}
          loop={true}
          effect="fade"
          fadeEffect={{ crossFade: true }}
          speed={1000}
          autoplay={{ delay: 5000, disableOnInteraction: false }}
          onSwiper={(swiper) => {
            swiperRef.current = swiper
            if (prefersReducedMotion()) swiper.autoplay.stop()
            else swiper.autoplay.start()
            dispatchTheme(swiper)
          }}
          onSlideChange={(swiper) => {
            setActiveIndex(swiper.realIndex)
            setFillKey(k => k + 1)
            dispatchTheme(swiper)
          }}
          className="main-visual__swiper"
        >
          {slides.map((slide, index) => (
            <SwiperSlide key={index}>
              <div className="main-visual__slide" inert={activeIndex !== index} aria-hidden={activeIndex !== index}>
                <picture>
                  <source media="(max-width: 768px)" srcSet={slide.mobileSrc} />
                  <img
                    src={slide.src}
                    alt=""
                    loading={index === 0 ? "eager" : "lazy"}
                    fetchPriority={index === 0 ? 'high' : undefined}
                    style={{ objectPosition: slide.objectPosition }}
                  />
                </picture>
                <div className={`main-visual__overlay main-visual__overlay--${slide.align} main-visual__overlay--${slide.theme}`} />
                <div className={`main-visual__copy main-visual__copy--${slide.align ?? 'left'} main-visual__copy--${slide.theme}`}>
                  {index === 0 ? <h1 className="main-visual__copy-title">{slide.title}</h1> : <h2 className="main-visual__copy-title">{slide.title}</h2>}
                  <Link className="main-visual__cta" to={slide.path}>{slide.cta} <span aria-hidden="true">↗</span></Link>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>

        <div className="main-visual__controls" data-aos="zoom-in" data-aos-delay="200">
          <div className="main-visual__progress-bar">
            <div
              key={fillKey}
              className={`main-visual__progress-fill${isPlaying ? '' : ' main-visual__progress-fill--paused'}`}
            />
          </div>
          <button
            type="button"
            className="main-visual__control-btn"
            onClick={handlePrev}
            aria-label="이전 슬라이드"
          >
            <i className="fas fa-chevron-left" />
          </button>
          <div className="main-visual__pagination">
            {String(activeIndex + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
          </div>
          <button
            type="button"
            className="main-visual__control-btn"
            onClick={handleNext}
            aria-label="다음 슬라이드"
          >
            <i className="fas fa-chevron-right" />
          </button>
          <button
            type="button"
            className="main-visual__control-btn"
            onClick={togglePlay}
            aria-label={isPlaying ? '일시정지' : '재생'}
          >
            <i className={`fas ${isPlaying ? 'fa-pause' : 'fa-play'}`} />
          </button>
        </div>
      </div>
    </section>
  )
}


