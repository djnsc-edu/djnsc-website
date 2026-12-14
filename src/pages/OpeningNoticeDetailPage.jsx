import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import DOMPurify from 'dompurify'
import { FiArrowLeft, FiHome, FiTrash2 } from 'react-icons/fi'
import SubPageHero from '../components/common/SubPageHero'
import NoticeImages from '../components/common/NoticeImages'
import MapBox from '../components/location/MapBox'
import { deleteOpeningNotice, fetchOpeningNoticeById, incrementOpeningNoticeViews } from '../services/noticeService'
import { useAuth } from '../hooks/useAuth'
import { isAdminUser } from '../utils/admin'
import locationData from '../data/locationData'
import './NoticePage.css'

const branch = locationData[0]

const heroTabs = [
  { label: '공지사항', to: '/notice' },
  { label: '개강소식', to: '/notice/start', active: true },
  { label: '뉴스', to: '/notice/news' },
]

export default function OpeningNoticeDetailPage() {
  const { openingNoticeId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [notice, setNotice] = useState(null)
  const [loading, setLoading] = useState(true)
  const viewedRef = useRef(false)

  const handleDelete = async () => {
    if (!window.confirm('이 게시글을 삭제하시겠습니까?')) return
    try {
      await deleteOpeningNotice(openingNoticeId)
      navigate('/notice/start')
    } catch {
      alert('삭제에 실패했습니다. 다시 시도해 주세요.')
    }
  }

  useEffect(() => {
    fetchOpeningNoticeById(openingNoticeId).then((data) => {
      setNotice(data)
      setLoading(false)
      if (!viewedRef.current) {
        viewedRef.current = true
        incrementOpeningNoticeViews(openingNoticeId)
      }
    })
  }, [openingNoticeId])

  if (loading) {
    return (
      <div className="notice-page">
        <div className="notice-board">
          <div className="notice-board__inner">
            <div className="notice-board__auth">
              <span className="notice-board__spinner" aria-label="불러오는 중" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!notice) {
    return <Navigate to="/notice/start" replace />
  }

  const paragraphs = notice.content ?? [notice.summary].filter(Boolean)
  // 블로그 원문 HTML은 DOMPurify로 안전하게 정화한 뒤 렌더링한다.
  const safeHtml = notice.html
    ? DOMPurify.sanitize(notice.html, { ADD_ATTR: ['referrerpolicy', 'target', 'loading'] })
    : null

  return (
    <div className="notice-page">
      <SubPageHero eyebrow="공지 및 소식" title="개강소식" tabs={heroTabs} />

      <div className="subpage-breadcrumb">
        <div className="subpage-breadcrumb__inner">
          <FiHome aria-hidden="true" />
          <span>공지 및 소식</span>
          <span className="subpage-breadcrumb__chevron">&gt;</span>
          <strong>개강소식</strong>
        </div>
      </div>

      <section className="notice-board">
        <div className="notice-board__inner">
          <article className="notice-detail">
            <div className="notice-detail__head">
              <p>{notice.category}</p>
              <h2>{notice.title}</h2>
              <div className="notice-detail__meta">
                <span>{notice.author}</span>
                <span>조회 {notice.views}</span>
                <time dateTime={notice.date}>{notice.date}</time>
              </div>
            </div>

            <div className="notice-detail__body">
              {safeHtml != null ? (
                <div
                  className="notice-detail__html"
                  dangerouslySetInnerHTML={{ __html: safeHtml }}
                />
              ) : (
                <>
                  {paragraphs.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                  <NoticeImages images={notice.images} />
                </>
              )}
              {notice.html && branch && (
                <section className="notice-detail__location" aria-label="오시는 길">
                  <h3>오시는 길</h3>
                  <MapBox lat={branch.lat} lng={branch.lng} name={branch.name} />
                  <p className="notice-detail__address">
                    <strong>{branch.name}</strong>
                    <span>{branch.address}</span>
                    <span>전화 {branch.phone}</span>
                  </p>
                </section>
              )}
              {notice.link && (
                <p className="notice-detail__source">
                  <a href={notice.link} target="_blank" rel="noopener noreferrer">네이버 블로그 원문 보기 →</a>
                </p>
              )}
            </div>

            <div className="notice-detail__actions">
              <Link to="/notice/start" className="notice-detail__back">
                <FiArrowLeft aria-hidden="true" />
                목록으로
              </Link>
              {isAdminUser(user) && (
                <button type="button" className="notice-board__delete" onClick={handleDelete}>
                  <FiTrash2 aria-hidden="true" />
                  삭제하기
                </button>
              )}
            </div>
          </article>
        </div>
      </section>
    </div>
  )
}
