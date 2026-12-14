import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { IoEyeOutline, IoEyeOffOutline } from 'react-icons/io5'
import { signUpWithEmail } from '../services/authService'
import { useAuth } from '../hooks/useAuth'
import { getFirebaseErrorMessage } from '../utils/firebaseErrorMessage'
import { academyConfig, consultationKakaoUrl } from '../data/academyConfig'
import './LoginPage.css'

export default function SignUpPage() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()

  const [name, setName]             = useState('')
  const [email, setEmail]           = useState('')
  const [password, setPassword]     = useState('')
  const [confirm, setConfirm]       = useState('')
  const [showPw, setShowPw]         = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError]           = useState('')

  useEffect(() => {
    if (!loading && user) navigate('/', { replace: true })
  }, [user, loading, navigate])

  // 가입이 막혀 있으면 안내 화면 유지
  if (!academyConfig.allowRegistration) {
    return (
      <div className="login-page signup-page">
        <div className="login-page__body">
          <div className="login-page__wrap">
            <h1 className="login-page__title">회원가입 안내</h1>
            <p className="login-page__subtitle">현재 신규 회원가입을 준비하고 있습니다.</p>
            <p className="login-page__subtitle">수업 상담에는 회원가입이 필요하지 않습니다.</p>
            <a href={consultationKakaoUrl} className="consultation-action" target="_blank" rel="noopener noreferrer">상담 안내 보기</a>
            <Link to="/login" className="consultation-course-link">기존 회원 로그인</Link>
          </div>
        </div>
      </div>
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (password !== confirm) {
      setError('비밀번호가 일치하지 않습니다.')
      return
    }
    if (password.length < 6) {
      setError('비밀번호는 6자 이상이어야 합니다.')
      return
    }

    setSubmitting(true)
    try {
      await signUpWithEmail(name.trim(), email, password)
      navigate('/', { replace: true })
    } catch (err) {
      setError(getFirebaseErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="login-page signup-page">
      <div className="login-page__body">
        <div className="login-page__wrap">
          <h1 className="login-page__title">회원가입</h1>
          <p className="login-page__subtitle">기본 정보를 입력해 주세요.</p>

          <form onSubmit={handleSubmit} className="login-page__form" noValidate>
            {/* 이름 */}
            <div className="login-page__field">
              <label className="login-page__label" htmlFor="signup-name">이름</label>
              <input
                id="signup-name"
                type="text"
                className="login-page__input"
                placeholder="이름"
                value={name}
                onChange={e => setName(e.target.value)}
                required
                autoComplete="name"
                autoFocus
              />
            </div>

            {/* 이메일 */}
            <div className="login-page__field">
              <label className="login-page__label" htmlFor="signup-email">이메일</label>
              <input
                id="signup-email"
                type="email"
                className="login-page__input"
                placeholder="name@company.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            {/* 비밀번호 */}
            <div className="login-page__field">
              <label className="login-page__label" htmlFor="signup-password">비밀번호</label>
              <div className="login-page__pw-wrap">
                <input
                  id="signup-password"
                  type={showPw ? 'text' : 'password'}
                  className="login-page__input"
                  placeholder="6자 이상"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="login-page__pw-toggle"
                  onClick={() => setShowPw(v => !v)}
                  aria-label={showPw ? '비밀번호 숨기기' : '비밀번호 보기'}
                  tabIndex={-1}
                >
                  {showPw ? <IoEyeOffOutline /> : <IoEyeOutline />}
                </button>
              </div>
            </div>

            {/* 비밀번호 확인 */}
            <div className="login-page__field">
              <label className="login-page__label" htmlFor="signup-confirm">비밀번호 확인</label>
              <input
                id="signup-confirm"
                type={showPw ? 'text' : 'password'}
                className="login-page__input"
                placeholder="비밀번호 재입력"
                value={confirm}
                onChange={e => setConfirm(e.target.value)}
                required
                autoComplete="new-password"
              />
            </div>

            {error && <p className="login-page__error" role="alert">{error}</p>}

            <button type="submit" className="login-page__submit" disabled={submitting}>
              {submitting ? '가입 중...' : '회원가입'}
            </button>
          </form>

          <p className="login-page__signup">
            이미 계정이 있으신가요?{' '}
            <Link to="/login" className="login-page__signup-link">로그인</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
