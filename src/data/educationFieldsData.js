import { curriculumLevels } from './curriculum'
// 홈 '초·중·고 교육과정' 섹션 카드 — 학교급 3종만 노출 (미국수학 등 추가 트랙은 상단 교육과정 메뉴에서 안내)
const descriptions = { elementary: '초등 심화와 집중선행', middle: '중등 심화와 입시 준비', high: '고교 내신·수능 대비' }
const educationFieldsData = curriculumLevels
  .filter(page => page.id in descriptions)
  .map((page, index) => ({ id: page.id, title: page.label, description: descriptions[page.id], image: `/images/courses${index + 1}.png`, path: page.path }))
export default educationFieldsData
