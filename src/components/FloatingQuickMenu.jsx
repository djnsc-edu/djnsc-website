import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { BsTelephoneFill } from 'react-icons/bs'
import {
  IoChatbubbleEllipses,
  IoClose,
  IoSend,
} from 'react-icons/io5'
import { FaYoutube } from 'react-icons/fa'
import { RiKakaoTalkFill } from 'react-icons/ri'
import { SiNaver } from 'react-icons/si'
import quickMenuData from '../data/quickMenuData'
import { getChatbotReply } from '../data/chatbotKnowledge'
import './FloatingQuickMenu.css'
import { consultationKakaoUrl } from '../data/academyConfig'

const isExternalLink = (href) => /^https?:\/\//.test(href)

const ICONS = {
  phone: <BsTelephoneFill />,
  chatbot: <IoChatbubbleEllipses />,
  kakao: <RiKakaoTalkFill />,
  youtube: <FaYoutube />,
  blog: <SiNaver size={18} />,
}

const INITIAL_MESSAGES = [
  {
    id: 1,
    sender: 'bot',
    text: '안녕하세요, 도성학원 챗봇입니다. 교육과정·입학·수업 관리·상담예약을 안내해 드립니다. 등록된 학원 정보를 바탕으로 답변하며 직원과의 실시간 채팅은 아닙니다. 이름·전화번호는 예약 폼에만 입력해 주세요.',
  },
]

const QUICK_QUESTIONS = [
  { id: 'course', label: '영재반·의대반 차이', text: '영재반과 의대반은 어떤 차이가 있나요?' },
  { id: 'start', label: '신규 입학', text: '초6도 신규 입학이 가능한가요?' },
  { id: 'consult', label: '상담 예약', text: '상담 예약하고 싶어요' },
  { id: 'location', label: '오시는 길', text: '학원 위치가 궁금해요' },
]

export default function FloatingQuickMenu({ mobileOnly = false }) {
  const [hidden, setHidden] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)
  const [socialNotice, setSocialNotice] = useState(false)
  const [chatText, setChatText] = useState('')
  const [messages, setMessages] = useState(INITIAL_MESSAGES)

  const footerRef = useRef(null)
  const menuRef = useRef(null)
  const inputRef = useRef(null)
  const logRef = useRef(null)
  const nextMessageIdRef = useRef(2)

  const { pathname } = useLocation()

  useEffect(() => {
    footerRef.current = document.querySelector('.footer')
    window.dispatchEvent(new Event('scroll'))
  }, [pathname])

  useEffect(() => {
    const check = () => {
      const footerEl = footerRef.current
      const vh = window.innerHeight

      if (footerEl) {
        const footerRect = footerEl.getBoundingClientRect()
        const menuEl = menuRef.current
        const menuBottom = menuEl
          ? menuEl.getBoundingClientRect().bottom + 16
          : vh * 0.75
        setHidden(footerRect.top < menuBottom)
      }
    }

    check()
    window.addEventListener('scroll', check, { passive: true })
    window.addEventListener('resize', check, { passive: true })

    const onDropdown = (e) => setDropdownOpen(e.detail.open)
    window.addEventListener('header-dropdown', onDropdown)

    return () => {
      window.removeEventListener('scroll', check)
      window.removeEventListener('resize', check)
      window.removeEventListener('header-dropdown', onDropdown)
    }
  }, [])

  useEffect(() => {
    if (!chatOpen) return undefined

    inputRef.current?.focus()

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setChatOpen(false)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [chatOpen])

  useEffect(() => {
    if (!chatOpen || !logRef.current) return
    logRef.current.scrollTop = logRef.current.scrollHeight
  }, [chatOpen, messages])

  const sendChatMessage = (text) => {
    const trimmed = text.trim()
    if (!trimmed) return

    const nextId = nextMessageIdRef.current
    nextMessageIdRef.current += 2
    setMessages((current) => [
      ...current,
      { id: nextId, sender: 'user', text: trimmed },
      {
        id: nextId + 1,
        sender: 'bot',
        ...getChatbotReply(trimmed, current.filter(message => message.sender === 'bot').at(-1)?.topic),
      },
    ])
    setChatText('')
  }

  const handleChatSubmit = (event) => {
    event.preventDefault()
    sendChatMessage(chatText)
  }

  const handleQuickMenuClick = (event, item) => {
    if (item.action !== 'chatbot') return

    event.preventDefault()
    setChatOpen((open) => !open)
  }

  return (
    <>
      <aside
        ref={menuRef}
        className={[
          'fqm',
          mobileOnly ? 'fqm--mobile-only' : '',
          hidden || dropdownOpen ? 'fqm--hidden' : '',
        ].filter(Boolean).join(' ')}
        aria-label="빠른 메뉴"
      >
        {quickMenuData.map((item) => {
          if (item.action === 'pending-social') return <button key={item.id} type="button" className="fqm__item" aria-label={item.label} aria-expanded={socialNotice} onClick={() => setSocialNotice(value => !value)}><span className="fqm__icon">{ICONS[item.type]}</span><span className="fqm__label">{item.label}</span></button>
          const isChatbot = item.action === 'chatbot'

          if (isChatbot) {
            return (
              <button
                key={item.id}
                type="button"
                className={[
                  'fqm__item',
                  chatOpen ? 'fqm__item--active' : '',
                ].filter(Boolean).join(' ')}
                aria-label={item.label}
                aria-expanded={chatOpen}
                aria-controls="floating-chatbot"
                onClick={(event) => handleQuickMenuClick(event, item)}
              >
                <span className="fqm__icon">{ICONS[item.type]}</span>
                <span className="fqm__label">{item.label}</span>
              </button>
            )
          }

          return (
            <a
              key={item.id}
              href={item.href}
              className="fqm__item"
              aria-label={item.label}
              {...(item.href && item.href !== '#' && !item.href.startsWith('tel') && !item.href.startsWith('/')
                ? { target: '_blank', rel: 'noopener noreferrer' }
                : {})}
            >
              <span className="fqm__icon">{ICONS[item.type]}</span>
              <span className="fqm__label">{item.label}</span>
            </a>
          )
        })}
      </aside>

      {socialNotice && <div className="fqm-social-notice" role="status">인스타그램 주소를 확인 중입니다.<button type="button" aria-label="SNS 안내 닫기" onClick={() => setSocialNotice(false)}>×</button></div>}
      {chatOpen && (
        <>
          <button
            type="button"
            className="chatbot-backdrop"
            aria-label="챗봇 닫기"
            onClick={() => setChatOpen(false)}
          />
          <section
            id="floating-chatbot"
            className="chatbot-panel"
            aria-label="챗봇 문의"
          >
            <header className="chatbot-panel__header">
              <div>
                <strong>챗봇 문의</strong>
                <span>도성학원 상담 도우미</span>
              </div>
              <button
                type="button"
                className="chatbot-panel__close"
                aria-label="챗봇 닫기"
                onClick={() => setChatOpen(false)}
              >
                <IoClose />
              </button>
            </header>

            <div className="chatbot-panel__body" role="log" aria-live="polite" ref={logRef}>
              {messages.map((message) => (
                <p
                  key={message.id}
                  className={[
                    'chatbot-message',
                    `chatbot-message--${message.sender}`,
                  ].join(' ')}
                >
                  {message.text}
                  {message.link && (isExternalLink(message.link.href)
                    ? <a className="chatbot-message__link" href={message.link.href} target="_blank" rel="noopener noreferrer" onClick={() => setChatOpen(false)}>{message.link.label} →</a>
                    : <Link className="chatbot-message__link" to={message.link.href} onClick={() => setChatOpen(false)}>{message.link.label} →</Link>)}
                </p>
              ))}
            </div>

            <div className="chatbot-panel__suggestions" aria-label="빠른 질문">
              {QUICK_QUESTIONS.map((question) => (
                <button
                  key={question.id}
                  type="button"
                  onClick={() => sendChatMessage(question.text)}
                >
                  {question.label}
                </button>
              ))}
            </div>

            <div className="chatbot-panel__quick">
              <a href={consultationKakaoUrl} target="_blank" rel="noopener noreferrer" onClick={() => setChatOpen(false)}><BsTelephoneFill />상담예약</a><Link to="/courses" onClick={() => setChatOpen(false)}>교육과정</Link>
            </div>

            <form className="chatbot-panel__form" onSubmit={handleChatSubmit}>
              <input
                ref={inputRef}
                type="text"
                value={chatText}
                onChange={(event) => setChatText(event.target.value)}
                placeholder="궁금한 교육 과정이나 안내 항목"
                maxLength={300}
                aria-label="문의 내용"
              />
              <button type="submit" aria-label="메시지 보내기">
                <IoSend />
              </button>
            </form>
          </section>
        </>
      )}
    </>
  )
}
