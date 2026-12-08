import { curriculumLevels } from './curriculum'
const descriptions = ['초등 심화와 집중선행', '중등 심화와 입시 준비', '고교 내신·수능 대비']
const educationFieldsData = curriculumLevels.map((page, index) => ({ id: page.id, title: page.label, description: descriptions[index], image: `/images/courses${index + 1}.png`, path: page.path }))
export default educationFieldsData
