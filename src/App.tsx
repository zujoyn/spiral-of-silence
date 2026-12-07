import { useCallback, useEffect, useRef, useState } from 'react'
import Stage from './scene/Stage'
import { ChapterRail, ChapterStatus, Header, Loading } from './components/Shell'
import Explorer from './components/Explorer'
import {
  ClimateChapter,
  FilmChapter,
  Footer,
  IntroChapter,
  LimitChapter,
  PartsChapter,
  TightenChapter,
  VoiceChapter,
  YouChapter,
} from './components/Chapters'
import { CHAPTERS, clamp, type ViewName } from './live'

export default function App() {
  const live = useRef({ scrollT: 0, chapter: 0, progress: 0 })
  const sectionRefs = useRef<(HTMLElement | null)[]>([])
  const barRef = useRef<HTMLDivElement>(null)
  const layersRef = useRef<HTMLDivElement>(null)

  const [chapter, setChapter] = useState(0)
  const [ready, setReady] = useState(false)
  const [climate, setClimate] = useState(0.62)
  const [selected, setSelected] = useState<number | null>(null)
  const [part, setPart] = useState<string | null>(null)
  const [exploring, setExploring] = useState(false)
  const [view, setView] = useState<ViewName>('overall')
  const [showThreshold, setShowThreshold] = useState(false)
  const [autoRotate, setAutoRotate] = useState(false)

  /* ---------------- 滚动 → 章节 + 进度 ---------------- */
  useEffect(() => {
    let raf = 0
    const read = () => {
      raf = 0
      const probe = window.scrollY + window.innerHeight * 0.42
      let idx = 0
      for (let i = 0; i < sectionRefs.current.length; i++) {
        const el = sectionRefs.current[i]
        if (!el) continue
        if (el.offsetTop <= probe) idx = i
      }
      const el = sectionRefs.current[idx]
      const h = el?.offsetHeight || window.innerHeight
      const progress = el ? clamp((probe - el.offsetTop) / h, 0, 1) : 0

      live.current.scrollT = idx + progress
      live.current.chapter = idx
      live.current.progress = progress

      if (barRef.current) {
        const total = document.documentElement.scrollHeight - window.innerHeight
        barRef.current.style.width = `${total > 0 ? (window.scrollY / total) * 100 : 0}%`
      }

      // 页脚升上来时，把最后一幕的文字层淡掉，免得文字被切一半
      if (layersRef.current) {
        const foot = document.querySelector('footer')
        if (foot) {
          const ft = foot.getBoundingClientRect().top
          const fade = clamp((window.innerHeight - ft) / (window.innerHeight * 0.42), 0, 1)
          layersRef.current.style.opacity = String(1 - fade)
        }
      }
      setChapter((c) => (c === idx ? c : idx))
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read)
    }
    read()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  /* ---------------- 自由观场：锁滚动 + Esc ---------------- */
  useEffect(() => {
    document.body.classList.toggle('is-exploring', exploring)
    document.body.style.overflow = exploring ? 'hidden' : ''
    if (!exploring) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setExploring(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [exploring])

  const openExplorer = useCallback(() => {
    setExploring(true)
    setView('overall')
  }, [])

  const interactive = exploring || chapter === 1

  return (
    <>
      <div className="backdrop" aria-hidden="true">
        <div className="horizon" />
        <div className="vignette" />
        <div className="grain" />
      </div>

      <Stage
        live={live}
        climate={climate}
        selected={selected}
        onSelect={setSelected}
        exploring={exploring}
        interactive={interactive}
        view={view}
        showThreshold={showThreshold}
        autoRotate={autoRotate}
        onReady={() => setReady(true)}
        onPart={setPart}
        activePart={part}
      />

      <div id="reading-progress" ref={barRef} />
      <Header active={chapter} onExplore={openExplorer} />
      <ChapterRail active={chapter} />
      <ChapterStatus active={chapter} />

      <div className="layers" ref={layersRef}>
        <div className={`layer${chapter === 0 ? ' is-active' : ''}`}>
          <IntroChapter />
        </div>
        <div className={`layer${chapter === 1 ? ' is-active' : ''}`}>
          <ClimateChapter climate={climate} setClimate={setClimate} selected={selected} onSelect={setSelected} />
        </div>
        <div className={`layer${chapter === 2 ? ' is-active' : ''}`}>
          <TightenChapter />
        </div>
        <div className={`layer${chapter === 3 ? ' is-active' : ''}`}>
          <PartsChapter part={part} onPart={setPart} />
        </div>
        <div className={`layer${chapter === 4 ? ' is-active' : ''}`}>
          <FilmChapter />
        </div>
        <div className={`layer${chapter === 5 ? ' is-active' : ''}`}>
          <VoiceChapter />
        </div>
        <div className={`layer${chapter === 6 ? ' is-active' : ''}`}>
          <YouChapter />
        </div>
        <div className={`layer${chapter === 7 ? ' is-active' : ''}`}>
          <LimitChapter />
        </div>
      </div>

      <main>
        {CHAPTERS.map((c, i) => (
          <section
            key={c.id}
            id={c.id}
            className="story"
            ref={(el) => {
              sectionRefs.current[i] = el
            }}
          />
        ))}
      </main>

      <Footer />

      <Loading ready={ready} />

      {exploring && (
        <Explorer
          climate={climate}
          setClimate={setClimate}
          selected={selected}
          onSelect={setSelected}
          view={view}
          setView={setView}
          showThreshold={showThreshold}
          setShowThreshold={setShowThreshold}
          autoRotate={autoRotate}
          setAutoRotate={setAutoRotate}
          onClose={() => setExploring(false)}
        />
      )}
    </>
  )
}
