const INK = 'var(--ink)'
const GOLD = 'var(--gold)'

const icons = {
  sense: (
    <svg viewBox="0 0 74 74" className="glyph" aria-hidden="true">
      <circle cx="37" cy="37" r="30" fill="none" stroke="#e2dacb" strokeWidth="1" />
      {[
        [20, 50], [28, 52], [36, 49], [44, 53], [52, 50], [24, 58], [40, 58], [56, 57],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="2.6" fill={INK} opacity={0.55} />
      ))}
      <path d="M17 34 Q27 22 37 34 T57 34" fill="none" stroke={GOLD} strokeWidth="1.5" />
      <circle cx="37" cy="34" r="2.2" fill={GOLD} />
    </svg>
  ),
  fear: (
    <svg viewBox="0 0 74 74" className="glyph" aria-hidden="true">
      <circle cx="37" cy="37" r="10" fill="none" stroke={INK} strokeWidth="1.6" />
      <circle cx="37" cy="37" r="3" fill={INK} />
      <circle cx="37" cy="37" r="21" fill="none" stroke={GOLD} strokeWidth="1.2" strokeDasharray="3 5" />
      <circle cx="37" cy="37" r="30" fill="none" stroke="#e2dacb" strokeWidth="1" />
      {[0, 60, 120, 180, 240, 300].map((deg) => {
        const a = (deg * Math.PI) / 180
        const x1 = 37 + Math.cos(a) * 23
        const y1 = 37 + Math.sin(a) * 23
        const x2 = 37 + Math.cos(a) * 30
        const y2 = 37 + Math.sin(a) * 30
        return <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth="1.2" opacity="0.42" />
      })}
    </svg>
  ),
  climate: (
    <svg viewBox="0 0 74 74" className="glyph" aria-hidden="true">
      <path d="M14 26 Q26 18 38 26 T62 26" fill="none" stroke="#d9d1c2" strokeWidth="1.2" />
      <path d="M14 38 Q26 30 38 38 T62 38" fill="none" stroke="#d9d1c2" strokeWidth="1.2" />
      <path d="M14 50 Q26 42 38 50 T62 50" fill="none" stroke="#d9d1c2" strokeWidth="1.2" />
      <path d="M12 38 Q22 33 32 38 T52 38" fill="none" stroke={INK} strokeWidth="1.7" />
      <path d="M48 34 L54 38 L48 42" fill="none" stroke={INK} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="22" cy="30" r="1.8" fill={GOLD} />
      <circle cx="34" cy="46" r="1.8" fill={GOLD} opacity="0.6" />
    </svg>
  ),
  spiral: (
    <svg viewBox="0 0 74 74" className="glyph" aria-hidden="true">
      <path
        d="M37 37 C37 30 44 29 47 34 C52 42 42 53 33 51 C21 48 17 34 25 24 C35 12 54 14 62 26"
        fill="none"
        stroke={INK}
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <circle cx="37" cy="37" r="2.4" fill={GOLD} />
    </svg>
  ),
}

const PARTS = [
  {
    key: 'sense',
    title: '准统计官能',
    en: 'Quasi-statistical sense',
    body: (
      <>
        人不需要看民调，也能估出周围多数人怎么想。诺依曼把这叫<em>准统计官能</em>——
        一种近乎本能的、对意见分布的测量能力，靠日常对话、表情、沉默来读。
        它不精确，但足够决定一个人敢不敢开口。
      </>
    ),
  },
  {
    key: 'fear',
    title: '被孤立的恐惧',
    en: 'Fear of isolation',
    body: (
      <>
        社会用<em>孤立</em>来惩罚离经叛道者。人不必真的被排挤，光是预感到会被排挤，
        就足以让人收声。诺依曼认为这是社会控制最底层的心理机制，也是螺旋的发动机。
      </>
    ),
  },
  {
    key: 'climate',
    title: '意见气候',
    en: 'Climate of opinion',
    body: (
      <>
        这里说的不是真实的意见分布，是人们<em>以为的</em>意见分布。两个数经常不一样，
        而决定行为的永远是后者。诺依曼对舆论的定义也因此很特别：
        能被公开表达而不招致孤立的那些意见。
      </>
    ),
  },
  {
    key: 'spiral',
    title: '螺旋',
    en: 'The spiral',
    body: (
      <>
        一方越说越响，另一方越听越觉得自己是少数，于是更沉默；更沉默又让前者显得更强势。
        一圈套一圈，声音被卷进去，直到某一方几乎<em>从公共视野里消失</em>——
        这不是谁被封了口，是它自己安静下去的。
      </>
    ),
  },
] as const

export default function PartsSection() {
  return (
    <section id="parts">
      <div className="wrap">
        <div className="sec-head">
          <span className="num">02 / 拆解</span>
          <h2>这台机器有四个零件</h2>
        </div>
        <p className="sec-sub">
          上面那个现场不是玩具。诺依曼在 1974 年的论文里，把它拆成了四个互相咬合的部件。
          缺任何一个，螺旋都转不起来。
        </p>

        <div className="parts">
          {PARTS.map((p) => (
            <article className="part" key={p.key}>
              {icons[p.key]}
              <div>
                <span className="en2">{p.en}</span>
                <h3>{p.title}</h3>
                <p>{p.body}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
