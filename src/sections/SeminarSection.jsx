import { useEffect, useRef, useState } from 'react'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Autoplay, A11y } from 'swiper/modules'
import 'swiper/css'
import seminarData from '../data/seminarData'
import { fetchLatestVideos } from '../services/youtubeService'
import { curriculumPages } from '../data/curriculum'
import SubPageHero from '../components/common/SubPageHero'
import './SeminarSection.css'
import { FiBookOpen, FiGitBranch, FiCalendar, FiChevronLeft, FiChevronRight, FiHome } from 'react-icons/fi'
const homeGuides = [
  {id:'learning',title:'도성의 수업 방식',description:'진도보다 먼저 확인하는 이해도와 풀이 과정',path:'#learning-standard',icon:FiBookOpen},
  {id:'tracks',title:'영재반·의대반 교육과정',description:'공통과정과 반별 주요 학습 내용을 확인하세요.',path:'#home-roadmap',icon:FiGitBranch},
  {id:'admission',title:'처음 만나는 도성학원',description:'입학 절차를 살펴보고 상담 일정을 예약하세요.',path:'/admissions',icon:FiCalendar},
]
export default function SeminarSection({ standalone = false, homeGuide = false }) {
  const slider = useRef(null)
  const [playing] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  // 유튜브 채널 최신 영상 자동 로딩(API 키 설정 시). 실패/미설정이면 null → 아래 정적 폴백 사용.
  const [liveVideos, setLiveVideos] = useState(null)
  useEffect(() => {
    let cancelled = false
    fetchLatestVideos().then(videos => { if (!cancelled && videos?.length) setLiveVideos(videos) })
    return () => { cancelled = true }
  }, [])
  const items = liveVideos ?? (seminarData.length ? seminarData : homeGuide ? homeGuides : curriculumPages.slice(1).map(page => ({ id: page.id, title: page.label, description: '설명회 영상은 등록 후 이곳에서 확인하실 수 있습니다.' })))
  const loopItems = items.length > 1 && items.length < 6 ? [...items, ...items, ...items].slice(0, Math.max(6, items.length * 2)) : items
  return <>{standalone && <><SubPageHero eyebrow="교육설명회" title="교육 설명회" /><div className="subpage-breadcrumb"><div className="subpage-breadcrumb__inner"><FiHome aria-hidden="true" /><strong>교육 설명회</strong></div></div></>}<section className="seminar">
    <div className="seminar__head"><p className="seminar__label">DOSEONG VIDEO</p><h2 className="seminar__title">{standalone ? '설명회 영상' : homeGuide ? '영상으로 만나는 도성학원' : '교육 설명회'}</h2><p className="seminar__desc">도성학원의 생생한 수업 현장과 이야기를 영상으로 만나보세요.</p></div>
    <div className="seminar__slider-wrap"><Swiper modules={[Autoplay, A11y]} onSwiper={instance => { slider.current = instance; if (!playing) instance.autoplay.stop() }} slidesPerView={1} centeredSlides breakpoints={{768:{slidesPerView:2},1025:{slidesPerView:3}}} spaceBetween={24} loop={loopItems.length >= 6} speed={700} autoplay={{delay:3500,disableOnInteraction:false}} className="seminar__swiper">
      {loopItems.map((item, index) => { const Card = item.youtubeUrl || item.path ? 'a' : 'div'; const Icon = item.icon; return <SwiperSlide key={`${item.id}-${index}`} className="seminar__slide"><Card className="seminar__card" {...(item.youtubeUrl ? {href:item.youtubeUrl,target:'_blank',rel:'noopener noreferrer'}:item.path?{href:item.path}:{})}><div className="seminar__card-thumb">{item.videoId ? <img src={`https://img.youtube.com/vi/${item.videoId}/maxresdefault.jpg`} onError={(e) => { if (!e.currentTarget.dataset.fb) { e.currentTarget.dataset.fb = '1'; e.currentTarget.src = `https://img.youtube.com/vi/${item.videoId}/mqdefault.jpg` } }} alt="" loading="lazy" className="seminar__card-img" /> : <div className="seminar__card-coming">{Icon ? <Icon size={64} aria-hidden="true" /> : '영상 등록 전'}</div>}</div><div className="seminar__card-body"><h3 className="seminar__card-title">{item.title}</h3><p className="seminar__card-desc">{item.description}</p></div></Card></SwiperSlide> })}
    </Swiper><div className="seminar__controls"><button type="button" onClick={()=>slider.current?.slidePrev()} aria-label="이전 설명회"><FiChevronLeft aria-hidden="true" /></button><button type="button" onClick={()=>slider.current?.slideNext()} aria-label="다음 설명회"><FiChevronRight aria-hidden="true" /></button></div></div>
  </section></>
}
