import { Link } from 'react-router-dom'
import { FaYoutube, FaInstagram } from 'react-icons/fa'
import { SiNaver } from 'react-icons/si'
import { footerNavItems, companyInfoItems, socialLinks } from '../data/footerData'
import './Footer.css'
import BrandMark from './BrandMark'
import brandLogo from '../assets/doseong-logo.jpg'

const SOCIAL_ICONS = {
  youtube:   <FaYoutube />,
  naver:     <SiNaver />,
  instagram: <FaInstagram />,
}

export default function Footer() {
  return (
    <footer className="footer">

      {/* ── FooterTop: 메뉴 — 전체 너비 border ── */}
      <div className="footer__top">
        <div className="footer__inner">
          <nav className="footer__nav">
            <ul className="footer__nav-list">
              {footerNavItems.map(item => (
                <li key={item.id} className="footer__nav-item">
                  {item.external ? (
                    <a href={item.path} className="footer__nav-link" target="_blank" rel="noopener noreferrer">{item.label}</a>
                  ) : (
                    <Link to={item.path} className="footer__nav-link">{item.label}</Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>

      <div className="footer__inner">
        {/* ── FooterBottom: 로고 + 정보 + SNS ── */}
        <div className="footer__bottom">

          {/* 좌측: 로고 · 회사정보 · 저작권 */}
          <div className="footer__info-area">
            <div className="footer__logo">
              <BrandMark logo={brandLogo} showName={false} />
            </div>

            <p className="footer__company-info">
              {companyInfoItems.map((item, idx) => (
                <span key={item.id}>
                  {idx !== 0 && <span className="footer__divider">|</span>}
                  <span className={item.bold ? 'footer__info-bold' : ''}>{item.text}</span>
                </span>
              ))}
            </p>

            <p className="footer__copy">© {new Date().getFullYear()} 도성학원</p>
          </div>

          {/* 우측: SNS */}
          <div className="footer__social">
            {socialLinks.map(item => (
              <a
                key={item.id}
                href={item.url}
                className={`footer__social-btn footer__social-btn--${item.type}`}
                aria-label={item.label}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="footer__social-icon">{SOCIAL_ICONS[item.type]}</span>
              </a>
            ))}
          </div>

        </div>
      </div>
    </footer>

  )
}
