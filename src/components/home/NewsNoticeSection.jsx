import { useEffect, useState } from 'react'
import { fetchOpeningNotices, fetchNotices } from '../../services/noticeService'
import { fetchNews } from '../../services/newsService'
import NewsNoticeColumn from '../cards/NewsNoticeColumn'
import './NewsNoticeSection.css'
export default function NewsNoticeSection() {
  const [activeTab, setActiveTab] = useState(0)
  const [opening, setOpening] = useState([])
  const [notices, setNotices] = useState([])
  const [news, setNews] = useState([])
  const [status, setStatus] = useState(['불러오는 중입니다.', '불러오는 중입니다.', '불러오는 중입니다.'])
  useEffect(() => {
    let active = true
    Promise.allSettled([fetchOpeningNotices(),fetchNotices(),fetchNews()]).then(results=>{if(!active)return;setOpening(results[0].status==='fulfilled'?results[0].value:[]);setNotices(results[1].status==='fulfilled'?results[1].value:[]);setNews(results[2].status==='fulfilled'?results[2].value:[]);setStatus(results.map(r=>r.status==='fulfilled'?'등록된 소식이 없습니다.':'게시판에서 소식을 확인해 주세요.'))})
    return ()=>{active=false}
  }, [])
  const columns = [{title:'개강소식',data:opening,linkPath:'/notice/start',empty:status[0]},{title:'공지사항',data:notices,linkPath:'/notice',empty:status[1]},{title:'뉴스',data:news,linkPath:'/news',empty:status[2]}]
  return <section className="news-notice"><div className="news-notice__tab-bar">{columns.map(({title},i)=><button key={title} type="button" className={`news-notice__tab${activeTab===i?' news-notice__tab--active':''}`} onClick={()=>setActiveTab(i)} aria-pressed={activeTab===i}>{title}</button>)}</div><div className="news-notice__inner">{columns.map(({title,data,linkPath,empty},i)=><NewsNoticeColumn key={title} title={title} items={data.slice(0,2)} emptyMessage={empty} linkPath={linkPath} className={activeTab!==i?'news-notice-col--hidden-mobile':''}/>)}</div></section>
}

