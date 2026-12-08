import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { courses } from '../data/academyContent'
import { curriculumLevels } from '../data/curriculum'
const titles = { '/admissions': '입학 대상·절차', '/orientation': '교육 설명회', '/online-class': '온라인수업', '/about/awards': '수상 실적', '/': '수학·과학·정보 전문교육', '/about': '학원 소개', '/about/intro': '학원 소개', '/about/teachers': '원장진 소개', '/about/location': '오시는 길', '/courses': '교육 과정', '/consultation': '상담예약', '/notice': '회원 공지사항', '/notice/announcement': '회원 공지사항', '/notice/start': '개강 소식', '/notice/news': '학원 소식', '/news': '학원 소식', '/login': '로그인', '/signup': '회원가입 안내' }
const description = '도성학원 교육 과정 안내. 초4~초5 공통 집중선행부터 영재학교·올림피아드 영재반과 의대·최상위 대입 의대반까지, 학년별 과정과 배치평가를 살펴보세요.'
export default function PageMetadata() {
  const { pathname, search } = useLocation()
  useEffect(() => {
    const course = courses.find(item => pathname === `/courses/${item.id}`)
    const curriculum = pathname === '/courses' ? (curriculumLevels.find(item => item.id === new URLSearchParams(search).get('view')) || curriculumLevels[0]) : undefined
    const title = `${curriculum?.title || course?.name || titles[pathname] || '페이지 안내'} | 도성학원`
    const desc = curriculum?.description || (course ? `${course.name} | 도성학원. ${course.summary}` : description)
    document.title = title
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', title)
    for (const selector of ['meta[name="description"]', 'meta[property="og:description"]']) document.querySelector(selector)?.setAttribute('content', desc)
  }, [pathname, search])
  return null
}


