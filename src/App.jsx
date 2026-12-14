import { useEffect } from 'react'
import AOS from 'aos'
import 'aos/dist/aos.css'
import { Outlet, useLocation } from 'react-router-dom'
import Header from './components/Header'
import Footer from './components/Footer'
import FloatingQuickMenu from './components/FloatingQuickMenu'
import TopButton from './components/TopButton'
import PageMetadata from './components/PageMetadata'
// .consultation-action / .consultation-course-link 등 공유 유틸 클래스를 전역 로드
// (이전엔 ConsultationPage가 eager import 했으나 페이지 제거로 전역 로더가 필요)
import './pages/ConsultationPage.css'

export default function App() {
  const location = useLocation()
  useEffect(() => { AOS.init({ duration: 600, once: true, offset: 40, disable: () => window.matchMedia('(prefers-reduced-motion: reduce)').matches }) }, [])
  const isAuthPage = ['/login', '/signup'].includes(location.pathname)

  useEffect(() => {
    window.scrollTo(0, 0)
    AOS.refresh()  }, [location.pathname])

  // 모바일 하단 고정 퀵바 높이만큼 페이지 하단 여백 확보 (index.css 참조)
  useEffect(() => {
    document.body.classList.toggle('has-quickbar', !isAuthPage)
    return () => document.body.classList.remove('has-quickbar')
  }, [isAuthPage])

  return (
    <>
      <PageMetadata />
      <a href="#main-content" className="skip-link">본문 바로가기</a>
      <Header />
      <main id="main-content" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
      {!isAuthPage && <FloatingQuickMenu />}
      {!isAuthPage && <TopButton />}
    </>
  )
}

