import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { IoChevronUp, IoChevronDown } from 'react-icons/io5'
import BrandMark from './BrandMark'
import brandLogo from '../assets/doseong-logo.jpg'
import { curriculumLevels } from '../data/curriculum'
import { useAuth } from '../hooks/useAuth'
import { logout } from '../services/authService'
import './Header.css'

const MENU_WIDTH = 150

const navItems = [
 { label: '학원소개', to: '/about', submenu: [{label:'도성학원 소개',to:'/about/intro'},{label:'강사진 소개',to:'/about/teachers'},{label:'수상 실적',to:'/about/awards'},{label:'오시는 길',to:'/about/location'}] },
 { label: '교육과정', to: '/courses', submenu: curriculumLevels.map(page => ({ label: page.label, to: page.path })) },
 { label: '입학 안내', to: '/admissions', submenu: [{ label: '입학 대상·절차', to: '/admissions' }, { label: '상담예약', to: '/consultation' }] },
 { label: '공지 및 소식', to: '/notice', submenu: [{label:'공지사항',to:'/notice/announcement'},{label:'개강 소식',to:'/notice/start'},{label:'학원 소식',to:'/notice/news'}] },
 { label: '교육설명회', to: '/orientation', submenu: [{label:'설명회 영상',to:'/orientation'}] },
]


export default function Header() {
  const location = useLocation()
  const { user, loading: authLoading } = useAuth()
  const isAuthPage = ['/login', '/signup'].includes(location.pathname)
  const isHomePage = location.pathname === '/'
  const isSubPage  = !isHomePage && !isAuthPage
  // 세부 메뉴 활성 판정: pathname뿐 아니라 ?view= 값까지 비교해 같은 경로의 탭 중 현재 탭만 활성화
  const isSubActive = (to) => {
    const [toPath, toQuery = ''] = to.split('?')
    const samePath = location.pathname === toPath || location.pathname.startsWith(`${toPath}/`)
    if (!samePath) return false
    const toView = new URLSearchParams(toQuery).get('view')
    const curView = new URLSearchParams(location.search).get('view')
    return toView || curView ? toView === curView : true
  }
  const [isTop, setIsTop] = useState(true)
  const [isHidden, setIsHidden] = useState(false)
  const [slideTheme, setSlideTheme] = useState(() => window.__slideTheme || 'light')
  const [activeMenu, setActiveMenu] = useState(null)

  const [isMobileMenuOpen, setIsMobileMenuOpen]   = useState(false)
  const [mobileAccordion, setMobileAccordion]     = useState(null)
  const [indicatorLeft, setIndicatorLeft] = useState(0)
  const [dropdownContentStyle, setDropdownContentStyle] = useState({
    left: 0,
    width: navItems.length * MENU_WIDTH,
  })

  const headerRef = useRef(null)
  const navItemRefs = useRef([])
  // 스크롤로 드롭다운을 닫은 뒤, 실제로 마우스를 움직이기 전까지 hover 재오픈 억제
  const suppressHoverRef = useRef(false)

  const updateDropdownPosition = () => {
    const firstNavItem = navItemRefs.current[0]
    const header = headerRef.current

    if (!firstNavItem || !header) return

    const firstNavRect = firstNavItem.getBoundingClientRect()
    const headerRect = header.getBoundingClientRect()

    setDropdownContentStyle({
      left: firstNavRect.left - headerRect.left,
      width: navItems.length * MENU_WIDTH,
    })
  }

  const updateIndicator = (index) => {
    setIndicatorLeft(index * MENU_WIDTH)
  }

  const handleNavEnter = (index) => {
    if (suppressHoverRef.current) return
    updateDropdownPosition()
    setActiveMenu(index)
    updateIndicator(index)
    window.dispatchEvent(new CustomEvent('header-dropdown', { detail: { open: true } }))
  }

  const handleHeaderLeave = () => {
    setActiveMenu(null)
    window.dispatchEvent(new CustomEvent('header-dropdown', { detail: { open: false } }))
  }

  const handleLogout = async () => {
    await logout()
    setIsMobileMenuOpen(false)
  }

  useEffect(() => {
    let lastY = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      setIsTop(y === 0)
      // 아래로 스크롤하면 헤더 숨김, 위로 스크롤하면 다시 표시 (상단 근처에서는 항상 표시)
      if (y <= 80) {
        setIsHidden(false)
      } else if (y > lastY + 6) {
        setIsHidden(true)
        // 아래로 스크롤하면 열려 있던 드롭다운을 닫아 헤더가 함께 사라지도록 함.
        // 마우스가 드롭다운 위에 있어도 재오픈되지 않게 hover를 억제 (실제로 마우스를 움직이면 해제)
        setActiveMenu(prev => {
          if (prev !== null) {
            suppressHoverRef.current = true
            window.dispatchEvent(new CustomEvent('header-dropdown', { detail: { open: false } }))
          }
          return null
        })
      } else if (y < lastY - 6) {
        setIsHidden(false)
      }
      lastY = y
    }
    onScroll()
    // 마우스를 실제로 움직이면 hover 억제 해제 (스크롤로 닫은 메뉴를 다시 열 수 있도록)
    const onMouseMove = () => {
      if (suppressHoverRef.current) suppressHoverRef.current = false
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('mousemove', onMouseMove, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('mousemove', onMouseMove)
    }
  }, [])

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth > 1024) setIsMobileMenuOpen(false)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    const handler = (e) => setSlideTheme(e.detail.theme)
    window.addEventListener('header-theme', handler)
    return () => window.removeEventListener('header-theme', handler)
  }, [])

  useEffect(() => {
    updateDropdownPosition()
    window.addEventListener('resize', updateDropdownPosition)

    return () => window.removeEventListener('resize', updateDropdownPosition)
  }, [])

  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? 'hidden' : ''
    document.body.classList.toggle('mobile-menu-open', isMobileMenuOpen)
    return () => {
      document.body.style.overflow = ''
      document.body.classList.remove('mobile-menu-open')
    }
  }, [isMobileMenuOpen])

  const isOpen = activeMenu !== null

  return (
    <header
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) handleHeaderLeave() }}
      onKeyDown={event => { if (event.key === "Escape") { handleHeaderLeave(); setIsMobileMenuOpen(false); headerRef.current?.querySelector(".header__hamburger")?.focus() } }}
      ref={headerRef}
      className={[
        'header',
        isSubPage ? 'header--absolute' : isAuthPage ? 'header--auth' : '',
        isSubPage
          ? 'header--top header--slide-light'
          : (isAuthPage
              ? ''
              : (isOpen || !isTop
                  ? 'header--scrolled'
                  : `header--top header--slide-${slideTheme}`)),
        isOpen ? 'header--open' : '',
        isMobileMenuOpen ? 'header--mobile-open' : '',
        isHidden && !isOpen && !isMobileMenuOpen ? 'header--hidden' : '',
      ].filter(Boolean).join(' ')}
      onMouseLeave={handleHeaderLeave}
    >
      <div className="header__inner">
        <Link to="/" className="header__logo">
          <BrandMark logo={brandLogo} showName={false} />
        </Link>

        <nav className="header__nav">
          <ul>
            {navItems.map((item, index) => (
              <li
                key={item.to}
                ref={(el) => {
                  navItemRefs.current[index] = el
                }}
                className={`header__nav-item${
                  activeMenu === index ? ' header__nav-item--active' : ''
                }`}
                onFocus={() => handleNavEnter(index)}
                onMouseEnter={() => handleNavEnter(index)}
              >
                {item.noLink ? (
                  <span className="header__nav-link">{item.label}</span>
                ) : (
                  <NavLink
                    to={item.to}
                    className={({ isActive }) =>
                      `header__nav-link${isActive ? ' active' : ''}`
                    }
                  >
                    {item.label}
                  </NavLink>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="header__actions">
          <a href="https://class.djnsc.com" target="_blank" rel="noopener noreferrer" className="header__button header__button--outline">온라인 클래스</a>
          <Link to="/consultation" className="header__button header__button--outline">상담예약</Link>

          {!authLoading && (
            user ? (
              <button
                type="button"
                className="header__button header__button--primary"
                onClick={handleLogout}
                title={`${user.displayName || user.email || '회원'} 계정 로그아웃`}
              >
                로그아웃
              </button>
            ) : (
              <Link to="/login" className="header__button header__button--primary">
                로그인
              </Link>
            )
          )}
        </div>

        <button
          type="button"
          className={`header__hamburger${isMobileMenuOpen ? ' header__hamburger--open' : ''}`}
          onClick={() => setIsMobileMenuOpen(v => !v)}
          aria-label={isMobileMenuOpen ? "메뉴 닫기" : "메뉴 열기"}
          aria-expanded={isMobileMenuOpen}
          aria-controls="mobile-navigation"
        >
          <span /><span /><span />
        </button>
      </div>

      <div inert={!isOpen} className={`header__dropdown${isOpen ? ' header__dropdown--visible' : ''}`}>
          <div className="header__dropdown-content" style={dropdownContentStyle}>
            <span
              className="header__dropdown-indicator"
              style={{ transform: `translateX(${indicatorLeft}px)` }}
            />

            {navItems.map((item, index) => (
              <div
                key={item.to}
                className={`header__submenu-column${
                  activeMenu === index ? ' header__submenu-column--active' : ''
                }`}
                onMouseEnter={() => handleNavEnter(index)}
              >
                <ul>
                  {item.submenu.map((sub, subIndex) => (
                    <li key={subIndex} className="header__submenu-item">
                      {sub.external ? (
                        <a
                          href={sub.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="header__submenu-link"
                        >
                          {sub.label}
                          <i className="fas fa-external-link-alt header__submenu-ext" />
                        </a>
                      ) : (
                        <Link
                          to={sub.to}
                          className={`header__submenu-link${isSubActive(sub.to) ? ' active' : ''}`}
                          aria-current={isSubActive(sub.to) ? 'page' : undefined}
                        >
                          {sub.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      {isMobileMenuOpen && (
        <nav id="mobile-navigation" className="header__mobile-menu">
          <div className="header__mobile-nav">
            {navItems.map((item, index) => {
              const open = mobileAccordion === index
              return (
                <div key={item.to} className="header__mobile-group">
                  <button
                    type="button"
                    className={`header__mobile-parent${open ? ' header__mobile-parent--open' : ''}`}
                    aria-expanded={open}
                    aria-controls={`mobile-submenu-${index}`}
                    onClick={() => setMobileAccordion(prev => prev === index ? null : index)}
                  >
                    <span>{item.label}</span>
                    {open ? <IoChevronUp /> : <IoChevronDown />}
                  </button>
                  <div id={`mobile-submenu-${index}`} inert={!open} className={`header__mobile-children${open ? ' header__mobile-children--open' : ''}`}>
                    <div className="header__mobile-children-inner">
                      {item.submenu?.map(sub => (
                        sub.external ? (
                          <a
                            key={sub.label}
                            href={sub.href}
                            className="header__mobile-sublink"
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => setIsMobileMenuOpen(false)}
                          >
                            {sub.label}
                          </a>
                        ) : (
                          <NavLink
                            key={sub.to}
                            to={sub.to}
                            className="header__mobile-sublink"
                            onClick={() => setIsMobileMenuOpen(false)}
                          >
                            {sub.label}
                          </NavLink>
                        )
                      ))}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="header__mobile-bottom">
            {!authLoading && (
              user ? (
                <button
                  type="button"
                  className="header__mobile-bottom-link"
                  onClick={handleLogout}
                >
                  {user.displayName ? `${user.displayName}님 로그아웃` : '로그아웃'}
                </button>
              ) : (
                <Link
                  to="/login"
                  className="header__mobile-bottom-link"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  로그인
                </Link>
              )
            )}
            <a href="https://class.djnsc.com" className="header__mobile-bottom-link" target="_blank" rel="noopener noreferrer" onClick={() => setIsMobileMenuOpen(false)}>온라인 클래스</a>
            <Link to="/consultation" className="header__mobile-bottom-link" onClick={() => setIsMobileMenuOpen(false)}>상담예약</Link>
          </div>
        </nav>
      )}
    </header>
  )
}

