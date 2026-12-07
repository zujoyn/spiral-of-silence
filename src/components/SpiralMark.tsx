import { useMemo } from 'react'

/**
 * 首屏的螺旋示意图：
 * 一条由外向内收的线，沿途的点越来越小、越来越淡 ——
 * 从「大家都在说」走到「没人再说」。
 */
export default function SpiralMark() {
  const { path, dots } = useMemo(() => {
    const turns = 3.35
    const steps = 520
    const rOuter = 178
    const rInner = 11
    const cx = 200
    const cy = 198

    let d = ''
    for (let i = 0; i <= steps; i++) {
      const t = i / steps
      const ang = t * turns * Math.PI * 2 - Math.PI / 2
      const r = rOuter - (rOuter - rInner) * t
      const x = cx + Math.cos(ang) * r
      const y = cy + Math.sin(ang) * r
      d += `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`
    }

    const ds = []
    for (let k = 0; k < 11; k++) {
      const t = 0.04 + (k / 10) * 0.9
      const ang = t * turns * Math.PI * 2 - Math.PI / 2
      const r = rOuter - (rOuter - rInner) * t
      ds.push({
        x: cx + Math.cos(ang) * r,
        y: cy + Math.sin(ang) * r,
        r: 6.6 - 4.4 * t,
        o: 1 - 0.72 * t,
      })
    }
    return { path: d, dots: ds }
  }, [])

  return (
    <svg viewBox="0 0 400 400" role="img" aria-label="沉默的螺旋示意图：声音由外向内逐圈减弱">
      <defs>
        <linearGradient id="spiralStroke" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#bf5a3c" />
          <stop offset="46%" stopColor="#a8802c" />
          <stop offset="100%" stopColor="#b8ae9d" />
        </linearGradient>
      </defs>

      {/* 三条淡淡的同心参考圈 */}
      {[168, 122, 76].map((r) => (
        <circle key={r} cx="200" cy="198" r={r} fill="none" stroke="#e2dacb" strokeWidth="1" />
      ))}

      <path d={path} fill="none" stroke="url(#spiralStroke)" strokeWidth="2.3" strokeLinecap="round" opacity="0.92" />

      {dots.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={p.r} fill="#2b2721" opacity={p.o} />
      ))}

      {/* 中心：只剩一个极小的点 */}
      <circle cx="200" cy="198" r="3.4" fill="#2b2721" />
      <circle cx="200" cy="198" r="12" fill="none" stroke="#2b2721" strokeWidth="0.8" opacity="0.28" />
    </svg>
  )
}
