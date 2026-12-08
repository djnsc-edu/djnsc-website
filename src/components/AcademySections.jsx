import { Link } from 'react-router-dom'
import { directors, pathway } from '../data/academyContent'
import { curriculumPages } from '../data/curriculum'
export function CourseList() {
  return <div className="ds-course-list">{curriculumPages.filter(page => ['gifted', 'medical'].includes(page.id)).map((page, index) => <Link className="ds-course" key={page.id} to={page.path}><span className="ds-course__number" aria-hidden="true">0{index + 1}</span><div><h3>{page.label}</h3><p>{page.description}</p></div><span className="ds-course__arrow" aria-hidden="true">↗</span></Link>)}</div>
}
export function DirectorList() {
  return <div className="ds-directors">{directors.map(person => <article className="ds-director" key={person.name}><p className="ds-eyebrow">{person.role}</p><h3>{person.name}</h3><p className="ds-director__education">{person.education}</p><ul>{person.areas.map(area => <li key={area}>{area}</li>)}</ul></article>)}</div>
}
export function LearningPathway() {
  return <section className="ds-pathway"><div className="ds-section"><p className="ds-eyebrow">학습 로드맵</p><h2>지금의 배움이<br />다음 목표로 이어지도록</h2><p className="ds-section__intro">기초 심화부터 경시와 입시까지, 현재 수준과 목표에 맞춰 학습 방향을 살펴봅니다.</p><ol>{pathway.map((step, i) => <li key={step}><span>0{i + 1}</span><strong>{step}</strong></li>)}</ol><p className="ds-pathway__note">모든 단계를 순서대로 수강하는 고정 과정은 아닙니다. 수업 선택은 학생의 목표에 따라 달라집니다.</p></div></section>
}
