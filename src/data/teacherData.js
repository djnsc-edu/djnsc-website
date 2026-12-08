import { directors } from './academyContent'
export const teacherData = directors.map((person, index) => ({ id: index + 1, name: person.name, role: person.role, field: person.education, career: person.areas, email: '', campuses: [], image: '', message: '' }))
