import { academyConfig } from '../data/academyConfig'

// 유튜브 채널 최신 영상을 YouTube Data API v3로 불러온다.
// VITE_YOUTUBE_API_KEY가 없거나 호출이 실패하면 null을 반환하고,
// 호출 측(SeminarSection)은 academyConfig.seminars 정적 목록으로 폴백한다.
const API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY
const CHANNEL_ID = academyConfig.youtubeChannelId
const CACHE_KEY = 'ds_yt_videos_v3'
const CACHE_TTL = 6 * 60 * 60 * 1000 // 6시간 — 쿼터 절약을 위해 캐시 사용

function decodeEntities(text) {
  if (!text) return ''
  const el = document.createElement('textarea')
  el.innerHTML = text
  return el.value
}

// 유튜브 원본 제목에서 뒤에 붙은 '| 도성수학학원' 류 채널 브랜딩 꼬리를 제거.
function cleanTitle(text) {
  let t = decodeEntities(text).trim()
  while (/\s*[|·–-]\s*[^|·–-]*도성[^|·–-]*$/.test(t)) {
    t = t.replace(/\s*[|·–-]\s*[^|·–-]*도성[^|·–-]*$/, '').trim()
  }
  return t
}

// 설명은 해시태그를 걷어내고 첫 줄만, 최대 70자.
function cleanDescription(text) {
  const noTags = decodeEntities(text).replace(/#[^\s#]+/g, ' ').replace(/[ \t]+/g, ' ')
  const first = noTags.split('\n').map(s => s.trim()).find(Boolean) || ''
  return first.length > 70 ? first.slice(0, 70).trim() + '…' : first
}

function readCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const { ts, videos } = JSON.parse(raw)
    if (!Array.isArray(videos) || Date.now() - ts > CACHE_TTL) return null
    return videos
  } catch {
    return null
  }
}

function writeCache(videos) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), videos }))
  } catch {
    /* localStorage 사용 불가 시 무시 */
  }
}

export async function fetchLatestVideos(max = 8) {
  if (!API_KEY || !CHANNEL_ID) return null

  const cached = readCache()
  if (cached) return cached

  const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&channelId=${CHANNEL_ID}&order=date&type=video&maxResults=${max}&key=${API_KEY}`

  try {
    const res = await fetch(url)
    if (!res.ok) return null

    const data = await res.json()
    const videos = (data.items ?? [])
      .filter(item => item.id?.videoId)
      .map(item => ({
        id: item.id.videoId,
        videoId: item.id.videoId,
        title: cleanTitle(item.snippet?.title),
        description: cleanDescription(item.snippet?.description),
        youtubeUrl: `https://www.youtube.com/watch?v=${item.id.videoId}`,
      }))

    if (!videos.length) return null

    writeCache(videos)
    return videos
  } catch {
    return null
  }
}
