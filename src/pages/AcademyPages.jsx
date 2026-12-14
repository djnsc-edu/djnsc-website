import { Link, useParams } from 'react-router-dom'
import { FiHome } from 'react-icons/fi'
import SubPageHero from '../components/common/SubPageHero'
import { CourseList, DirectorList, LearningPathway } from '../components/AcademySections'
import { courses } from '../data/academyContent'
import { academyConfig, consultationKakaoUrl } from '../data/academyConfig'
import NotFoundPage from './NotFoundPage'
export function AcademyAboutPage() {
  return <><SubPageHero eyebrow="도성학원 소개" title="수학·과학·정보를 연결하는 배움" /><section className="ds-section"><div className="ds-section__head"><h2>영재·심화부터<br />대학입시까지</h2><p>KAIST 원장진이 수업을 설계하고 지도합니다.<br />수학·과학·정보를 함께 바라보며 학생의 현재 수준과 목표에 맞는 학습을 안내합니다.</p></div><CourseList /></section><LearningPathway /></>
}
export function AcademyTeachersPage() {
  return <><SubPageHero eyebrow="원장진 소개" title="깊이 있는 학습을 함께합니다" /><section className="ds-section"><h2 className="ds-visually-hidden">원장 약력과 지도 분야</h2><DirectorList /><p className="ds-section__intro">과정별 학습 내용과 학생의 목표를 바탕으로 수업을 선택해 보세요.</p><Link className="ds-text-link" to="/courses">교육 과정 살펴보기 →</Link></section></>
}
export function AcademyCoursePage() {
  const { courseId } = useParams()
  const course = courses.find(item => item.id === courseId)
  if (!course) return <NotFoundPage />
  return <><SubPageHero eyebrow="교육 과정" title={course.name} tabs={courses.map(item => ({ label: item.name, to: `/courses/${item.id}`, active: item.id === courseId }))} /><div className="subpage-breadcrumb"><div className="subpage-breadcrumb__inner"><FiHome aria-hidden="true" /><span>교육과정</span><span className="subpage-breadcrumb__chevron">&gt;</span><strong>{course.name}</strong></div></div><section className="ds-section"><p className="ds-eyebrow">{course.subject}</p><h2 className="ds-course-title">{course.summary}</h2><div className="ds-audience"><strong>이런 학생에게</strong><p>{course.audience}</p></div><h2 className="ds-content-heading">무엇을 배우나요?</h2><div className="ds-topic-grid">{course.topics.map(([title, description], i) => <article key={title}><span className="ds-eyebrow">0{i + 1}</span><h3>{title}</h3><p>{description}</p></article>)}</div><div className="ds-course-next"><h2>수업을 선택하기 전에</h2><p>현재 학년과 진도, 목표를 정리해 주세요. 반 편성·수업 일정·수강료는 상담 시 확인해 주세요.</p><a className="ds-button" href={consultationKakaoUrl} target="_blank" rel="noopener noreferrer">{course.name} 상담 안내 <span aria-hidden="true">↗</span></a></div><Link className="ds-text-link" to="/courses">← 전체 교육 과정 보기</Link></section></>
}
export function AcademyLocationPage() {
  return <><SubPageHero eyebrow="오시는 길" title="방문 전, 위치와 일정을 확인해 주세요" /><section className="ds-section ds-location"><h2>학원 위치</h2>{academyConfig.address ? <p>{academyConfig.address}</p> : <p>학원 주소와 방문 안내를 확인 중입니다. 위치가 안내되기 전에는 방문 일정을 확정하지 말아 주세요.</p>}<a className="ds-button" href={consultationKakaoUrl} target="_blank" rel="noopener noreferrer">상담 안내 확인하기 →</a></section></>
}
