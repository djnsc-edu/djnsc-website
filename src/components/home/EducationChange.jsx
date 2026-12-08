import { FiBookOpen, FiEdit3, FiSearch, FiGitBranch, FiArrowDown } from 'react-icons/fi'
import './EducationChange.css'

const skills = [
  { title: '문제를 해석하는 힘', word: '이해', icon: FiSearch, description: '문제의 조건을 파악하고, 필요한 개념을 찾아냅니다.', lesson: '개념 설명 · 확인 문제' },
  { title: '해결 방법을 찾는 힘', word: '사고', icon: FiGitBranch, description: '배운 개념을 연결해 새로운 문제에 적용합니다.', lesson: '단계별 심화 · 새로운 유형' },
  { title: '풀이를 설명하는 힘', word: '논리', icon: FiEdit3, description: '답에 이르는 과정을 논리적으로 표현합니다.', lesson: '풀이 첨삭 · 오답 재확인' },
]

export default function EducationChange() {
  return <>
    <section className="story-section education-change" id="education-change">
      <div className="story-inner">
        <header className="story-heading">
          <p className="story-label">교육과 평가의 변화</p>
          <h2>정답을 넘어, <em>생각의 과정</em>을 보는 평가.</h2>
          <p>개념을 이해하는 것에서 나아가,<br />생각하고 해결한 과정을 설명하는 힘이 중요해지고 있습니다.</p>
        </header>
        <div className="change-comparison">
          <article><div className="change-card-title"><FiBookOpen aria-hidden="true" /><h3>교육과정이 강조하는 학습</h3></div><div className="change-card-body"><strong>개념 이해와 탐구</strong><p>개념을 연결하고,<br />배운 내용을 새로운 상황에 적용합니다.</p><span>2022 개정 교육과정</span></div></article>
          <span className="change-join" aria-label="서로 연결되는 변화">＋</span>
          <article><div className="change-card-title"><FiEdit3 aria-hidden="true" /><h3>달라지는 평가의 기준</h3></div><div className="change-card-body"><strong>과정과 설명을 중시하는 평가</strong><p>정답뿐 아니라 생각하고 해결하는 과정을<br />자신의 방식으로 표현합니다.</p><span>서울시교육청 서·논술형 평가 확대</span></div></article>
        </div>
        <p className="change-source">출처: <a href="https://www.goe.go.kr/resource/old/BBSMSTR_000000030136/BBS_202502121043100571.pdf" target="_blank" rel="noreferrer">교육부 「2022 개정 교육과정」</a> · <a href="https://enews.sen.go.kr/news/view.do?bbsSn=190722" target="_blank" rel="noreferrer">서울특별시교육청 서·논술형 평가 관련 자료</a><br /><span className="change-source-note">※ 학교·과목별 평가 방식과 반영 비중은 다를 수 있습니다.</span></p>
      </div>
    </section>
    <section className="story-section education-skills" id="learning-standard">
      <div className="story-inner">
        <header className="story-heading"><p className="story-label">도성이 기르는 수학의 힘</p><h2>이해하고, 풀어내고,<br />설명할 수 있도록.</h2><p>필요한 역량을 매일의 수업으로 연결합니다.</p></header>
        <div className="skill-path">
          {skills.map(({ title, word, icon: Icon, description, lesson }, i) => <article className="skill-column" key={word}>
            <div className="skill-orbit"><span><Icon aria-hidden="true" /><strong>{word}</strong></span></div>
            <div className="skill-connector" aria-hidden="true"><FiArrowDown /></div>
            <div className="skill-explanation"><span className="skill-index">0{i + 1}</span><h3>{title}</h3><p>{description}</p><div className="skill-lesson">{lesson}</div></div>
          </article>)}
        </div>
        <a className="story-link" href="#home-learning">도성의 수업 과정 살펴보기 <FiArrowDown aria-hidden="true" /></a>
      </div>
    </section>
  </>
}
