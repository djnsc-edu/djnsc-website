import { useEffect, useRef, useState } from 'react'

// @antv/infographic 선언형 DSL.
// compare-hierarchy-left-right: 두 축(items[0]/[1])이 중앙에서 좌우로 뻗는 분기형.
// "vs" 대결 구도가 아니라 공통 기반에서 두 트랙으로 나뉘는 서사에 맞다.
// theme 블록으로 사이트 브랜드 컬러(마룬)를 주입해 기본 파랑/청록 팔레트를 대체한다.
// 두 트랙의 항목 수(목표·핵심 과목·학습 성격 = 3개)를 동일하게 맞춰 좌우 정렬을 일관되게 유지한다.
// colorBg는 섹션 배경(--color-bg-subtle #F5F2F0)과 동일하게 맞춰
// 인포그래픽을 감싸는 흰 박스가 배경에 녹아들도록 한다.
const DSL = `infographic compare-hierarchy-left-right-circle-node-pill-badge
theme
  colorPrimary #750014
  colorBg #F5F2F0
  palette
    - #750014
    - #750014
data
  items
    - label 영재반
      children
        - label 목표
          desc 영재학교·과학고·올림피아드
        - label 핵심 과목
          desc 대수·정수·기하·조합
        - label 학습 성격
          desc 낯선 문제를 분석·증명
    - label 의대반
      children
        - label 목표
          desc 의대·서울대·KAIST 대입
        - label 핵심 과목
          desc 고등수학·내신·평가원·수능
        - label 학습 성격
          desc 정확도·실전 해결력`

// @antv/infographic는 바닐라 JS 명령형 라이브러리(SVG 렌더)이므로
// ref 컨테이너에 mount 시 인스턴스를 생성하고 unmount 시 destroy 한다.
// 라이브러리 자체는 dynamic import로 lazy 로드해 초기 번들에서 제외한다.
export default function TrackInfographicAntv() {
  const ref = useRef(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    let instance
    let cancelled = false
    import('@antv/infographic')
      .then(({ Infographic, setDefaultFont }) => {
        if (cancelled || !ref.current) return
        // AntV 기본 폰트(Alibaba PuHuiTi)는 한글이 폴백 렌더돼 가독성이 떨어진다.
        // 사이트 본문 폰트로 지정하면 canvas 측정·SVG 표시가 모두 Pretendard로 일관된다.
        setDefaultFont("Pretendard, 'Noto Sans KR', 'Apple SD Gothic Neo', sans-serif")
        instance = new Infographic({
          container: ref.current,
          width: '100%',
          height: '100%',
          editable: false,
        })
        instance.render(DSL)
      })
      .catch((err) => {
        console.error('[TrackInfographicAntv]', err)
        if (!cancelled) setError(err)
      })
    return () => {
      cancelled = true
      instance?.destroy?.()
    }
  }, [])

  if (error) {
    return <p className="track-antv track-antv--error">인포그래픽을 불러오지 못했습니다.</p>
  }
  return (
    <div
      ref={ref}
      className="track-antv"
      role="img"
      aria-label="영재반과 의대반 교육과정 비교 인포그래픽"
    />
  )
}
