import { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom'
import App from './App'
import SeminarSection from './sections/SeminarSection'

const AboutPage = lazy(() => import('./pages/AboutPage'))
const TeachersPage = lazy(() => import('./pages/TeachersPage'))
const AwardsPage = lazy(() => import('./pages/AwardsPage'))
const LocationPage = lazy(() => import('./pages/LocationPage'))
import { AcademyCoursePage } from './pages/AcademyPages'
const CurriculumPage = lazy(() => import('./pages/CurriculumPage'))
const AdmissionsPage = lazy(() => import('./pages/AdmissionsPage'))
const BookingAdminPage = lazy(() => import('./pages/BookingAdminPage'))
import HomePage from './pages/HomePage'
import ErrorPage from './pages/ErrorPage'
const ComingSoonPage = lazy(() => import('./pages/ComingSoonPage'))
const SignUpPage = lazy(() => import('./pages/SignUpPage'))
const NoticePage = lazy(() => import('./pages/NoticePage'))
const NoticeDetailPage = lazy(() => import('./pages/NoticeDetailPage'))
const OpeningNoticePage = lazy(() => import('./pages/OpeningNoticePage'))
const NoticeWritePage = lazy(() => import('./pages/NoticeWritePage'))
const NoticeEditPage = lazy(() => import('./pages/NoticeEditPage'))
const OpeningNoticeWritePage = lazy(() => import('./pages/OpeningNoticeWritePage'))
const OpeningNoticeDetailPage = lazy(() => import('./pages/OpeningNoticeDetailPage'))
const NewsPage = lazy(() => import('./pages/NewsPage'))
const NewsWritePage = lazy(() => import('./pages/NewsWritePage'))
const NewsDetailPage = lazy(() => import('./pages/NewsDetailPage'))
const NewsEditPage = lazy(() => import('./pages/NewsEditPage'))
const AdminRoute = lazy(() => import('./components/auth/RouteGuards').then(module => ({ default: module.AdminRoute })))
import ConsultationPage from './pages/ConsultationPage'
import NotFoundPage from './pages/NotFoundPage'

const LoginPage = lazy(() => import('./pages/LoginPage'))

const router = createBrowserRouter([
  {
    path: '/',
    element: <Suspense fallback={<p role="status">페이지를 불러오는 중입니다.</p>}><App /></Suspense>,
    errorElement: <ErrorPage />,
    children: [
      { index: true, element: <HomePage /> },
      {
        path: 'login',
        element: (
          <Suspense fallback={null}>
            <LoginPage />
          </Suspense>
        ),
      },
      { path: 'signup', element: <SignUpPage /> },
      { path: 'about', element: <AboutPage /> },
      { path: 'about/intro', element: <AboutPage /> },
      { path: 'about/teachers', element: <TeachersPage /> },
      { path: 'about/awards', element: <AwardsPage /> },
      { path: 'about/location', element: <LocationPage /> },
      { path: 'courses', element: <CurriculumPage /> },
      { path: 'admissions', element: <AdmissionsPage /> },
      { path: 'booking-admin', element: <BookingAdminPage /> },
      { path: 'courses/foundation', element: <Navigate to="/courses?view=foundation" replace /> },
      { path: 'courses/track-gifted', element: <Navigate to="/courses?view=gifted" replace /> },
      { path: 'courses/medical', element: <Navigate to="/courses?view=medical" replace /> },
      { path: 'courses/assessment', element: <Navigate to="/courses?view=assessment" replace /> },
      { path: 'courses/certification', element: <Navigate to="/courses" replace /> },
      { path: 'courses/gifted', element: <Navigate to="/courses?view=gifted" replace /> },
      { path: 'courses/olympiad', element: <Navigate to="/courses" replace /> },
      { path: 'courses/international', element: <Navigate to="/courses" replace /> },
      { path: 'courses/college', element: <Navigate to="/courses?view=medical" replace /> },
      { path: 'orientation', element: <SeminarSection standalone /> },
      { path: 'online-class', element: <Navigate to="/consultation" replace /> },
      { path: 'courses/:courseId', element: <AcademyCoursePage /> },
      { path: 'opening-news', element: <Navigate to="/notice/start" replace /> },
      { path: 'opening-news/*', element: <ComingSoonPage /> },
      { path: 'notice', element: <NoticePage /> },
      { path: 'notice/announcement', element: <NoticePage /> },
      { path: 'notice/start', element: <OpeningNoticePage /> },
      {
        path: 'notice/start/write',
        element: <AdminRoute fallback="/notice/start"><OpeningNoticeWritePage /></AdminRoute>,
      },
      { path: 'notice/start/:openingNoticeId', element: <OpeningNoticeDetailPage /> },
      {
        path: 'notice/write',
        element: <AdminRoute fallback="/notice"><NoticeWritePage /></AdminRoute>,
      },
      { path: 'notice/news', element: <NewsPage /> },
      {
        path: 'notice/news/write',
        element: <AdminRoute fallback="/notice/news"><NewsWritePage /></AdminRoute>,
      },
      { path: 'notice/news/:newsId', element: <NewsDetailPage /> },
      {
        path: 'notice/news/:newsId/edit',
        element: <AdminRoute fallback="/notice/news"><NewsEditPage /></AdminRoute>,
      },
      { path: 'notice/:noticeId', element: <NoticeDetailPage /> },
      {
        path: 'notice/:noticeId/edit',
        element: <AdminRoute fallback="/notice"><NoticeEditPage /></AdminRoute>,
      },
      { path: 'news', element: <NewsPage /> },
      {
        path: 'news/write',
        element: <AdminRoute fallback="/news"><NewsWritePage /></AdminRoute>,
      },
      { path: 'news/:newsId', element: <NewsDetailPage /> },
      {
        path: 'news/:newsId/edit',
        element: <AdminRoute fallback="/news"><NewsEditPage /></AdminRoute>,
      },
      { path: 'consultation', element: <ConsultationPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])

export default function Router() {
  return <RouterProvider router={router} />
}

