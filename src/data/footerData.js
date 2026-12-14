import { academyConfig, consultationKakaoUrl } from './academyConfig'
export const footerNavItems = [{ id: 1, label: '학원소개', path: '/about' }, { id: 2, label: '교육과정', path: '/courses' }, { id: 6, label: '입학 안내', path: '/admissions' }, { id: 3, label: '공지 및 소식', path: '/notice' }, { id: 4, label: '교육설명회', path: '/orientation' }, { id: 5, label: '상담예약', path: consultationKakaoUrl, external: true }]
export const companyInfoItems = [{ id: 1, text: '도성학원' }, ...(academyConfig.address ? [{ id: 2, text: academyConfig.address }] : []), ...(academyConfig.consultation.phone ? [{ id: 3, text: `상담문의 ${academyConfig.consultation.phone}` }] : [])]
export const socialLinks = []


