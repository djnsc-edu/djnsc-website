import { Link } from 'react-router-dom'
import { FiArrowRight, FiArrowDown, FiCheckCircle, FiRefreshCw, FiSearch, FiBookOpen, FiEdit3, FiTarget, FiGitBranch, FiAward, FiTrendingUp, FiLayers, FiMapPin, FiClock, FiCheckSquare } from 'react-icons/fi'
import TrackInfographicAntv from './TrackInfographicAntv'
import { consultationKakaoUrl } from '../../data/academyConfig'

export function StoryIcon({ icon: Icon }) { return <span className="story-icon"><Icon aria-hidden="true" /></span> }
function Heading({ label, title, children }) { return <header className="story-heading"><p className="story-label">{label}</p><h2>{title}</h2>{children && <p>{children}</p>}</header> }
function More({ to, children }) { return <Link className="story-link" to={to}>{children}<FiArrowRight aria-hidden="true" /></Link> }

export function LearningStandard() {
  return <section className="story-section" id="learning-standard"><div className="story-inner">
    <Heading label="도성의 교육 기준" title={<>배운 진도와<br />풀 수 있는 실력은 다릅니다.</>}>다음 과정을 배우기 전에, 지금의 이해부터 확인합니다.</Heading>
    <div className="standard-flow" aria-label="이해도 확인 후 다음 진도 또는 재학습">
      <article><StoryIcon icon={FiSearch} /><h3>실제 이해도 확인</h3><p>개념을 알고 있는지,<br />혼자 적용할 수 있는지</p></article>
      <FiArrowRight className="flow-arrow" aria-hidden="true" />
      <div className="standard-decision"><FiCheckCircle aria-hidden="true" /><strong>다음 과정을 배울<br />준비가 되었나요?</strong></div>
      <FiArrowRight className="flow-arrow" aria-hidden="true" />
      <article className="standard-next"><StoryIcon icon={FiTrendingUp} /><h3>다음 진도로</h3><p>성취도를 확인한 뒤<br />선행과 심화를 이어갑니다.</p></article>
      <div className="standard-return"><FiRefreshCw aria-hidden="true" /><div><strong>부족한 부분은 다시</strong><p>재수업 → 추가 과제 → 재평가</p></div><span>이해도 재확인</span></div>
    </div>
    <p className="story-footnote">어디까지 배웠는가보다, 실제로 무엇을 할 수 있는가를 봅니다.</p>
  </div></section>
}

export function TrackRoadmap() {
  return <section className="story-section story-section--soft" id="home-roadmap"><div className="story-inner">
    <Heading label="교육과정" title="영재반·의대반 교육과정">공통과정에서 기본기를 쌓고, 반별 목표에 맞춰 심화합니다.</Heading>
    <div className="roadmap-foundation"><StoryIcon icon={FiLayers} /><div><span className="story-label">초4·초5 공통과정</span><h3>초등 심화에서 고등 수학의 기반까지</h3><p>중등 전 과정 → 공통수학 1·2</p></div></div>
    <div className="roadmap-junction"><FiArrowDown aria-hidden="true" /><span>학습 기반을 다진 뒤, 배치평가</span><FiGitBranch aria-hidden="true" /></div>
    <div className="roadmap-tracks">
      <article className="track-panel"><div className="track-panel-top"><StoryIcon icon={FiAward} /><span>경시·탐구 중심</span></div><h3>영재반</h3><p className="track-goal">영재학교 · 과학고 · 올림피아드</p><div className="track-subjects"><span>대수</span><span>정수</span><span>기하</span><span>조합</span></div><p>처음 만나는 문제를 분석하고,<br />자신의 풀이를 논리적으로 설명합니다.</p><More to="/courses?view=gifted">영재반 자세히 보기</More></article>
      <article className="track-panel"><div className="track-panel-top"><StoryIcon icon={FiTarget} /><span>교과 완성·실전 중심</span></div><h3>의대반</h3><p className="track-goal">의대 · 서울대 · KAIST 등 최상위권 대입</p><div className="track-subjects"><span>고등 수학</span><span>내신</span><span>평가원</span><span>수능</span></div><p>고등 수학의 완성도를 높이고,<br />정확도와 실전 문제 해결력을 다집니다.</p><More to="/courses?view=medical">의대반 자세히 보기</More></article>
    </div>
    <div className="story-centered"><More to="/courses">전체 교육과정 보기</More></div>
  </div></section>
}

// B안: 프로젝트 스타일 신규 HTML 디자인.
// (1) 흐름 — 공통과정 → 배치평가 → 반 배정을 번호가 붙은 가로 여정으로 명시
// (2) 정보 구분 — 영재반·의대반을 semantic <table>로 행별 대비(목표·대상·과목·성격)
const TRACK_ROWS = [
  { dim: '지향', g: '경시·탐구 중심', m: '교과 완성·실전 중심' },
  { dim: '목표', g: '영재학교 · 과학고 · 올림피아드', m: '의대 · 서울대 · KAIST 등 최상위권 대입' },
  { dim: '핵심 과목', g: ['대수', '정수', '기하', '조합'], m: ['고등 수학', '내신', '평가원', '수능'] },
  { dim: '학습 성격', g: '처음 만난 문제를 분석하고 자신의 풀이를 논리적으로 설명', m: '고등 수학의 완성도를 높이고 정확도와 실전 해결력을 다짐' },
]
function TrackCell({ value }) {
  if (Array.isArray(value)) return <ul className="rmv2-tags">{value.map((v) => <li key={v}>{v}</li>)}</ul>
  return <span>{value}</span>
}

export function TrackRoadmapV2() {
  return <section className="story-section rmv2" id="home-roadmap-v2"><div className="story-inner">
    <Heading label="교육과정" title="영재반·의대반 교육과정">공통과정에서 기본기를 쌓고, 배치평가 후 반별 목표에 맞춰 심화합니다.</Heading>
    <ol className="rmv2-flow" aria-label="공통과정에서 배치평가를 거쳐 반 배정까지의 흐름">
      <li className="rmv2-node"><span className="rmv2-step">1</span><StoryIcon icon={FiLayers} /><h3>초4·초5 공통과정</h3><p>중등 전 과정 → 공통수학 1·2</p></li>
      <li className="rmv2-arrow" aria-hidden="true"><FiArrowRight /></li>
      <li className="rmv2-node"><span className="rmv2-step">2</span><StoryIcon icon={FiCheckSquare} /><h3>배치평가</h3><p>학습 기반을 확인하고 트랙을 정합니다</p></li>
      <li className="rmv2-arrow" aria-hidden="true"><FiGitBranch /></li>
      <li className="rmv2-node rmv2-node--branch"><span className="rmv2-step">3</span><StoryIcon icon={FiGitBranch} /><h3>반 배정</h3><p>목표에 맞춰 두 트랙으로 심화</p></li>
    </ol>
    <table className="rmv2-matrix">
      <caption>영재반과 의대반 교육과정 비교</caption>
      <thead>
        <tr>
          <td className="rmv2-corner" />
          <th scope="col" className="rmv2-th rmv2-th--g"><StoryIcon icon={FiAward} /><span>영재반</span><small>영재·과학고 트랙</small></th>
          <th scope="col" className="rmv2-th rmv2-th--m"><StoryIcon icon={FiTarget} /><span>의대반</span><small>최상위권 대입 트랙</small></th>
        </tr>
      </thead>
      <tbody>
        {TRACK_ROWS.map((row) => (
          <tr key={row.dim}>
            <th scope="row" className="rmv2-dim">{row.dim}</th>
            <td className="rmv2-g"><TrackCell value={row.g} /></td>
            <td className="rmv2-m"><TrackCell value={row.m} /></td>
          </tr>
        ))}
      </tbody>
    </table>
    <div className="rmv2-links"><More to="/courses?view=gifted">영재반 자세히</More><More to="/courses?view=medical">의대반 자세히</More></div>
  </div></section>
}

// 홈 교육과정 섹션: @antv/infographic로 렌더한 영재반·의대반 분기 인포그래픽.
export function TrackInfographicSection() {
  return <section className="story-section" id="home-roadmap"><div className="story-inner">
    <Heading label="교육과정" title="영재반·의대반 교육과정">공통과정에서 기본기를 쌓고, 배치평가 후 반별 목표에 맞춰 심화합니다.</Heading>
    <TrackInfographicAntv />
    <div className="story-centered"><More to="/courses">전체 교육과정 보기</More></div>
  </div></section>
}

export function StudySpace() {
  return <section className="story-section story-section--soft"><div className="story-inner study-layout"><div><p className="story-label">지정 학습공간</p><h2>수업이 끝나도,<br />공부는 이어집니다.</h2><p className="study-copy">자리에 앉아 오답을 펼치고, 남은 과제를 이어갑니다.<br />수업 밖의 공부도 학습 과정의 일부입니다.</p></div><div className="study-diagram"><div className="study-desk"><FiBookOpen aria-hidden="true" /><strong>나의 학습 자리</strong><span>오답 노트 · 오늘의 과제</span></div><ul><li><FiCheckSquare aria-hidden="true" />출결 확인</li><li><FiClock aria-hidden="true" />학습 시간 관리</li><li><FiEdit3 aria-hidden="true" />과제 진행 확인</li></ul></div></div></section>
}

export function VisitAndReserve() {
  return <section className="story-section story-visit"><div className="story-inner"><div><p className="story-label">도성학원에서 만나요</p><h2>우리 아이의 수학,<br />다음 방향을 함께 찾습니다.</h2><p>상담은 카카오톡 채널 채팅으로 안내해 드립니다.</p><a className="story-button" href={consultationKakaoUrl} target="_blank" rel="noopener noreferrer">상담예약<FiArrowRight aria-hidden="true" /></a></div><div className="visit-address"><StoryIcon icon={FiMapPin} /><h3>서울 서초구 서초중앙로33길 7</h3><p>반포동 50-5</p><More to="/admissions">입학 절차 살펴보기</More></div></div></section>
}
