import { Link } from 'react-router-dom'
import SubPageHero from '../components/common/SubPageHero'
import { academyConfig } from '../data/academyConfig'
export default function OnlineClassPage() {
  return <><SubPageHero eyebrow="온라인수업" title="온라인 수업 입장 안내" /><section className="ds-section"><h2>수강 중인 수업에 참여하세요</h2>{academyConfig.onlineClassUrl ? <a className="ds-button" href={academyConfig.onlineClassUrl} target="_blank" rel="noopener noreferrer">온라인 수업 입장 (새 창)</a> : <p className="ds-section__intro">현재 등록된 온라인 수업 링크가 없습니다. 수업 참여 방법은 학원에서 안내받아 주세요.</p>}<Link className="ds-text-link" to="/consultation">상담 안내 확인 →</Link></section></>
}
