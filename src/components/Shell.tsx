import { useEffect, useState } from 'react'
import { CHAPTERS } from '../live'

export function Header({ active, onExplore }: { active: number; onExplore: () => void }) {
  return (
    <header className="site-header">
      <a className="brand" href="#intro">
        <svg viewBox="0 0 44 44" aria-hidden="true">
          <circle cx="22" cy="22" r="17" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <path
            d="M22 22 C22 16 28 15 31 20 C36 28 27 38 18 36 C6 33 4 19 12 10 C21 0 37 4 40 15"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <circle cx="22" cy="22" r="1.6" fill="currentColor" />
        </svg>
        <span>
          沉默的螺旋<small>1974 · 诺依曼</small>
        </span>
      </a>

      <nav aria-label="篇章导航">
        {CHAPTERS.map((c, i) => (
          <a key={c.id} href={`#${c.id}`} className={i === active ? 'active' : ''}>
            {c.name}
          </a>
        ))}
      </nav>

      <button className="text-btn" onClick={onExplore}>
        自由观场 ↗
      </button>
    </header>
  )
}

export function ChapterRail({ active }: { active: number }) {
  return (
    <aside className="chapter-rail" aria-label="快速跳转">
      {CHAPTERS.map((c, i) => (
        <a key={c.id} href={`#${c.id}`} className={i === active ? 'active' : ''} aria-label={c.label} />
      ))}
    </aside>
  )
}

export function ChapterStatus({ active }: { active: number }) {
  const c = CHAPTERS[Math.min(active, CHAPTERS.length - 1)]
  return (
    <div className="chapter-status">
      <b>{c.num}</b>
      <span>/ {String(CHAPTERS.length).padStart(2, '0')}</span>
      <i />
      <span className="cname">{c.name}</span>
    </div>
  )
}

/** 加载：二十个人一个一个站到位，比转圈圈诚实 */
export function Loading({ ready }: { ready: boolean }) {
  const [pct, setPct] = useState(0)

  useEffect(() => {
    const id = window.setInterval(() => {
      setPct((p) => (p >= 96 ? p : p + Math.max(1, Math.round((96 - p) * 0.12))))
    }, 90)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    if (ready) setPct(100)
  }, [ready])

  useEffect(() => {
    document.body.classList.toggle('is-loading', !ready)
  }, [ready])

  return (
    <div className={`loader${ready ? ' done' : ''}`} aria-hidden={ready}>
      <svg className="loader-crowd" viewBox="0 0 200 200" aria-label="正在生成二十个人">
        <circle cx="100" cy="100" r="74" fill="none" stroke="#ddd5c6" strokeWidth="1" />
        <circle cx="100" cy="100" r="42" fill="none" stroke="#e7e0d3" strokeWidth="1" />
        {Array.from({ length: 20 }).map((_, i) => {
          const a = (i / 20) * Math.PI * 2 - Math.PI / 2
          const x = 100 + Math.cos(a) * 74
          const y = 100 + Math.sin(a) * 74
          return (
            <g key={i} style={{ animationDelay: `${i * 0.055}s` }}>
              <circle cx={x} cy={y} r="3.4" fill={i % 2 === 0 ? '#c1502f' : '#2f6a8a'} />
            </g>
          )
        })}
        <circle cx="100" cy="100" r="5" fill="none" stroke="#a8802c" strokeWidth="1.2" />
      </svg>

      <p className="loader-title">先来二十个人。</p>
      <p className="loader-sub">
        正在构筑现场 <b>{pct}%</b>
      </p>
      <div className="loader-bar">
        <i style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}
