import { useMemo, useState } from 'react'
import { ROSTER, voiceStrength } from '../scene/roster'
import { CHAPTERS, clamp } from '../live'

const GOLD = '#a8802c'
const A = '#c1502f'
const B = '#2f6a8a'
const INK = '#241f19'

/* ══════════════════════════ 01 初见 ══════════════════════════ */

export function IntroChapter() {
  return (
    <div className="panel intro-panel">
      <h1 className="display">
        <span className="l">沉默的</span>
        <span className="r">螺旋</span>
      </h1>

      <div className="intro-meta left">
        <p>1974 · 伊丽莎白·诺埃尔-诺依曼</p>
        <span className="seal">舆论</span>
      </div>
      <div className="intro-meta right">
        <p>The Spiral of Silence</p>
      </div>

      <p className="intro-note">
        你明明不同意，
        <br />
        为什么最后没有开口？
      </p>
      <p className="intro-note right">
        二十个人，十比十，
        <br />
        围着一块没有答案的牌子。
      </p>

      <a className="cue" href="#climate">
        向下，走进这个现场 <span>↓</span>
      </a>
    </div>
  )
}

/* ══════════════════════════ 02 气候 ══════════════════════════ */

export function ClimateChapter({
  climate,
  setClimate,
  selected,
  onSelect,
}: {
  climate: number
  setClimate: (v: number) => void
  selected: number | null
  onSelect: (v: number | null) => void
}) {
  const aTalking = ROSTER.filter((p) => p.stance === 'A' && voiceStrength(p, climate) > 0.02).length
  const bTalking = ROSTER.filter((p) => p.stance === 'B' && voiceStrength(p, climate) > 0.02).length
  const sel = selected === null ? null : ROSTER.find((p) => p.id === selected)

  return (
    <div className="panel climate-panel">
      <div className="copy left">
        <p className="eyebrow">02 / 气候</p>
        <h2>
          先把气候，
          <br />
          拨到一边。
        </h2>
        <p className="lead">二十个人里，支持与反对各十个。变的是谁敢开口。</p>
        <p className="hint">点任意一个人，看他心里那笔账。</p>
      </div>

      <div className="dock">
        <div className="dock-row">
          <label className="slab" htmlFor="climate-slider">
            意见气候 <output>{Math.round(climate * 100)}%</output>
          </label>
          <input
            id="climate-slider"
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={climate}
            onChange={(e) => setClimate(Number(e.target.value))}
          />
          <p className="slab-note">「支持方」被认为占了多少</p>
        </div>

        <div className="bars">
          <div className="bar">
            <span className="bl" style={{ color: A }}>
              支持 · {aTalking} / 10 在说
            </span>
            <div className="bt">
              <i style={{ width: `${(aTalking / 10) * 100}%`, background: A }} />
            </div>
          </div>
          <div className="bar">
            <span className="bl" style={{ color: B }}>
              反对 · {bTalking} / 10 在说
            </span>
            <div className="bt">
              <i style={{ width: `${(bTalking / 10) * 100}%`, background: B }} />
            </div>
          </div>
        </div>

        <div className="presets">
          {[
            { l: '势均力敌', v: 0.5 },
            { l: '略偏支持 62%', v: 0.62 },
            { l: '一边倒 87%', v: 0.87 },
          ].map((p) => (
            <button key={p.l} className={Math.abs(climate - p.v) < 0.015 ? 'on' : ''} onClick={() => setClimate(p.v)}>
              {p.l}
            </button>
          ))}
        </div>
      </div>

      {sel && (
        <aside className="inspect-card">
          <div className="ic-top">
            <span className="ic-tag" style={{ color: sel.stance === 'A' ? A : B }}>
              {sel.stance === 'A' ? '支持' : '反对'}
              {sel.hardCore ? ' · 中坚分子' : ''}
            </span>
            <button className="ic-x" onClick={() => onSelect(null)} aria-label="关闭">
              ×
            </button>
          </div>
          <b className="ic-title">{sel.hardCore ? '他照说不误' : voiceStrength(sel, climate) > 0.02 ? '他开口了' : '他把话咽回去了'}</b>
          <p className="ic-body">
            {sel.hardCore ? (
              <>他是「中坚分子」：即使只有 {Math.round((sel.stance === 'A' ? climate : 1 - climate) * 100)}% 的人和他站一起，他也照说。螺旋在他身上推不动。</>
            ) : voiceStrength(sel, climate) > 0.02 ? (
              <>
                他判断本方有 {Math.round(clamp((sel.stance === 'A' ? climate : 1 - climate) + sel.bias, 0, 1) * 100)}% 的人，
                高过他 {Math.round(sel.threshold * 100)}% 的门槛，于是把话说出来了。
              </>
            ) : (
              <>
                他判断本方只有 {Math.round(clamp((sel.stance === 'A' ? climate : 1 - climate) + sel.bias, 0, 1) * 100)}% 的人，
                低于他 {Math.round(sel.threshold * 100)}% 的门槛。他不觉得自己错，只是觉得说了会被孤立。
              </>
            )}
          </p>
          <div className="ic-meta">
            <span>感知本方占比 {Math.round(clamp((sel.stance === 'A' ? climate : 1 - climate) + sel.bias, 0, 1) * 100)}%</span>
            <span>开口门槛 {Math.round(sel.threshold * 100)}%</span>
          </div>
        </aside>
      )}
    </div>
  )
}

/* ══════════════════════════ 03 收紧 ══════════════════════════ */

export function TightenChapter() {
  const talking = ROSTER.filter((p) => voiceStrength(p, 0.93) > 0.02).length
  return (
    <div className="panel tighten-panel">
      <div className="copy left">
        <p className="eyebrow">03 / 收紧</p>
        <h2>
          可人数，
          <br />
          一个没少。
        </h2>
        <p className="lead">十个人还是十个人。消失的是声音。</p>
      </div>

      <div className="big-num">
        <b>93<small>%</small></b>
        <span>的人认为「这边赢定了」</span>
      </div>

      <div className="counts">
        <div>
          <em>实际立场</em>
          <b>
            10 <s>:</s> 10
          </b>
        </div>
        <div>
          <em>公开说话</em>
          <b>
            {ROSTER.filter((p) => voiceStrength(p, 0.93) > 0.02 && p.stance === 'A').length} <s>:</s>{' '}
            {ROSTER.filter((p) => voiceStrength(p, 0.93) > 0.02 && p.stance === 'B').length}
          </b>
        </div>
        <div>
          <em>仍在开口</em>
          <b>{talking}</b>
        </div>
      </div>

      <p className="edge-note">
        地面上的螺旋线为示意 · 二十人的门槛由固定种子生成，不是真实调查数据
      </p>
    </div>
  )
}

/* ══════════════════════════ 04 拆解 ══════════════════════════ */

export const PARTS: Record<string, { name: string; en: string; body: React.ReactNode }> = {
  'lbl-sense': {
    name: '准统计官能',
    en: 'quasi-statistical sense',
    body: (
      <>
        人不用看民调，也能估出周围多数人怎么想。靠日常对话、表情、谁的玩笑没人接。
        诺依曼叫它<em>准统计官能</em>——一种近乎本能的、对意见分布的测量能力。
        它不精确，但足够决定一个人敢不敢开口。
      </>
    ),
  },
  'lbl-threshold': {
    name: '开口门槛',
    en: 'threshold of speaking',
    body: (
      <>
        每个人都有一条自己能承受的线：本方至少占多少，我才说。线画在 44% 到 66% 之间，
        因人而异。<b>门槛高的人先沉默</b>，而他们一沉默，别人的判断依据就少一分，
        剩下的人的门槛就相对更高了。
      </>
    ),
  },
  'lbl-climate': {
    name: '意见气候',
    en: 'climate of opinion',
    body: (
      <>
        这里说的不是真实的意见分布，是人们<em>以为的</em>分布。两个数经常不一样，
        而决定行为的永远是后者。诺依曼对舆论的定义也因此很特别：
        能被公开表达而不招致孤立的那些意见。
      </>
    ),
  },
  'lbl-spiral': {
    name: '螺旋',
    en: 'the spiral',
    body: (
      <>
        一方越说越响，另一方越觉得自己是少数，于是更沉默；更沉默又让前者显得更强势。
        一圈套一圈，直到某一方几乎<em>从公共视野里消失</em>。
        这不是谁被封了口，是它自己安静下去的。
      </>
    ),
  },
}

export function PartsChapter({ part, onPart }: { part: string | null; onPart: (v: string | null) => void }) {
  const cur = part ? PARTS[part] : null
  return (
    <div className="panel parts-panel">
      <div className="copy left">
        <p className="eyebrow">04 / 拆解</p>
        <h2>
          四个零件，
          <br />
          咬在一起转。
        </h2>
        <p className="lead">缺任何一个，螺旋都转不起来。</p>
        <p className="hint">点右边任意一个名字。</p>
      </div>

      <aside className={`part-note${cur ? ' on' : ' off'}`}>
        {cur ? (
          <>
            <div className="pn-top">
              <span className="pn-en">{cur.en}</span>
              <button className="ic-x" onClick={() => onPart(null)} aria-label="关闭">
                ×
              </button>
            </div>
            <h3>{cur.name}</h3>
            <p>{cur.body}</p>
          </>
        ) : (
          <p className="ic-empty">四个名字都标在场景上了。点一个，看它在这个人身上起什么作用。</p>
        )}
      </aside>
    </div>
  )
}

/* ══════════════════════════ 05 短片 ══════════════════════════ */

export function FilmChapter() {
  const [failed, setFailed] = useState(false)
  return (
    <div className="panel film-panel">
      <div className="copy left">
        <p className="eyebrow">05 / 短片</p>
        <h2>
          四十一秒，
          <br />
          看完一圈螺旋。
        </h2>
        <p className="lead">
          势均力敌 → 有人开始不说
          <br />
          → 螺旋收紧 → 少数派消失
        </p>
        <p className="hint">没有旁白，字幕自己说话。教室不放音响也看得懂。</p>
      </div>

      <figure className="film-frame">
        {failed ? (
          <div className="film-fallback">
            <p>短片加载失败</p>
            <span>视频文件在 /video/spiral.mp4</span>
          </div>
        ) : (
          <video
            controls
            playsInline
            preload="metadata"
            poster="./video/poster.jpg"
            onError={() => setFailed(true)}
          >
            <source src="./video/spiral.mp4" type="video/mp4" />
          </video>
        )}
        <figcaption>Hyperframes 生成 · 40.6 秒 · 1920 × 1080 · 无音轨</figcaption>
      </figure>
    </div>
  )
}

/* ══════════════════════════ 06 声量 ══════════════════════════ */

const W = 760
const H = 400
const PAD = { l: 46, r: 74, t: 34, b: 52 }
const X0 = PAD.l
const X1 = W - PAD.r
const Y0 = H - PAD.b
const Y1 = PAD.t
const MAX_WEEK = 12
const sx = (w: number) => X0 + (w / MAX_WEEK) * (X1 - X0)
const sy = (v: number) => Y0 - v * (Y0 - Y1)
const sm = (u: number) => u * u * (3 - 2 * u)
const major = (u: number) => 0.5 + 0.44 * sm(u)
const minor = (u: number) => Math.max(0.04, 0.5 - 0.46 * Math.pow(sm(u), 0.78))

export function VoiceChapter() {
  const [week, setWeek] = useState(6)
  const { pm, pn } = useMemo(() => {
    let a = ''
    let b = ''
    for (let i = 0; i <= 80; i++) {
      const u = i / 80
      a += `${i === 0 ? 'M' : 'L'}${sx(u * MAX_WEEK).toFixed(1)},${sy(major(u)).toFixed(1)}`
      b += `${i === 0 ? 'M' : 'L'}${sx(u * MAX_WEEK).toFixed(1)},${sy(minor(u)).toFixed(1)}`
    }
    return { pm: a, pn: b }
  }, [])

  const u = week / MAX_WEEK
  const mv = major(u)
  const nv = minor(u)
  const cx = sx(week)

  return (
    <div className="panel voice-panel">
      <div className="copy left">
        <p className="eyebrow">06 / 声量</p>
        <h2>
          声音分开走，
          <br />
          人数没动。
        </h2>
        <p className="lead">竖轴是「公开说话的比例」，不是人数。那条水平虚线才是人数，从头到尾十比十。</p>
      </div>

      <figure className="chart-frame">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="多数派声量上升、少数派声量衰减的曲线">
          {[0, 0.25, 0.5, 0.75, 1].map((v) => (
            <g key={v}>
              <line x1={X0} y1={sy(v)} x2={X1} y2={sy(v)} stroke="#e3dbcb" strokeWidth="1" />
              <text x={X0 - 12} y={sy(v) + 4} textAnchor="end" fontSize="10" fill="#8c8474" fontFamily="monospace">
                {v.toFixed(2)}
              </text>
            </g>
          ))}
          {[0, 3, 6, 9, 12].map((w) => (
            <g key={w}>
              <line x1={sx(w)} y1={Y0} x2={sx(w)} y2={Y0 + 5} stroke="#c9c0ae" strokeWidth="1" />
              <text x={sx(w)} y={Y0 + 22} textAnchor="middle" fontSize="10" fill="#8c8474" fontFamily="monospace">
                第 {w} 周
              </text>
            </g>
          ))}

          <line x1={X0} y1={sy(0.5)} x2={X1} y2={sy(0.5)} stroke="#b8ae9d" strokeWidth="1.2" strokeDasharray="2 5" />
          <text x={X1 + 10} y={sy(0.5) - 4} fontSize="9.5" fill="#8c8474" fontFamily="monospace">
            实际人数
          </text>
          <text x={X1 + 10} y={sy(0.5) + 11} fontSize="9.5" fill="#8c8474" fontFamily="monospace">
            10 : 10
          </text>

          <path d={pm} fill="none" stroke={A} strokeWidth="2.3" strokeLinecap="round" />
          <path d={pn} fill="none" stroke={B} strokeWidth="2.3" strokeLinecap="round" />

          <text x={sx(7.2)} y={sy(0.93)} fontSize="11.5" fill={A} fontFamily="'PingFang SC',sans-serif" paintOrder="stroke" stroke="#f7f3ea" strokeWidth="4" strokeLinejoin="round">
            多数的声音
          </text>
          <text x={sx(6.4)} y={sy(0.15)} fontSize="11.5" fill={B} fontFamily="'PingFang SC',sans-serif" paintOrder="stroke" stroke="#f7f3ea" strokeWidth="4" strokeLinejoin="round">
            少数的声音
          </text>

          <line x1={cx} y1={Y1} x2={cx} y2={Y0} stroke={GOLD} strokeWidth="1" strokeDasharray="3 4" opacity="0.8" />
          <circle cx={cx} cy={sy(mv)} r="4" fill={A} stroke="#f7f3ea" strokeWidth="2" />
          <circle cx={cx} cy={sy(nv)} r="4" fill={B} stroke="#f7f3ea" strokeWidth="2" />
          <line x1={cx + 7} y1={sy(mv)} x2={cx + 7} y2={sy(nv)} stroke={INK} strokeWidth="1" opacity="0.3" />
          <text x={cx + 13} y={(sy(mv) + sy(nv)) / 2 + 4} fontSize="9.5" fill="#57503f" fontFamily="monospace">
            差 {(mv - nv).toFixed(2)}
          </text>
        </svg>

        <div className="chart-ctl">
          <span>第 {week.toFixed(1)} 周</span>
          <input type="range" min={0} max={MAX_WEEK} step={0.25} value={week} onChange={(e) => setWeek(Number(e.target.value))} aria-label="时间轴" />
          <span style={{ color: A }}>多 {mv.toFixed(2)}</span>
          <span style={{ color: B }}>少 {nv.toFixed(2)}</span>
        </div>
      </figure>
    </div>
  )
}

/* ══════════════════════════ 07 轮到你 ══════════════════════════ */

type Vote = 'A' | 'B' | null
type After = 'argue' | 'soften' | 'silent' | null

const AFTER_TEXT: Record<Exclude<After, null>, string> = {
  argue:
    '你说出来了。代价不是被开除，是接下来一周里，你在群里发每条消息前都要先想一遍措辞。诺依曼说的「孤立」不是一次性的惩罚，是这种持续的、轻微的紧张。',
  soften:
    '你把「这是侵占」改成了「可能有点累」。意思没变，音量变了。这就是螺旋落在一个具体的人身上的样子——不是观点消失了，是表达被调低了。',
  silent:
    '你什么都没说。第二天话题就换了。这个意见从来没有进入过公共讨论，但它确实真实地存在过——只是没人听见。',
}

export function YouChapter() {
  const [vote, setVote] = useState<Vote>(null)
  const [after, setAfter] = useState<After>(null)
  const reset = () => {
    setVote(null)
    setAfter(null)
  }

  return (
    <div className="panel you-panel">
      <div className="copy left">
        <p className="eyebrow">07 / 轮到你</p>
        <h2>
          换你站进
          <br />
          这个圈。
        </h2>
        <p className="lead">先表个态。然后再看一眼，你办公室里「公开说出来」的是什么。</p>
      </div>

      <div className="you-board">
        <p className="yb-q">议题：公司要求员工周末必须回复工作消息</p>

        <div className="yb-opts">
          <button
            className={vote === 'A' ? 'on' : ''}
            onClick={() => {
              setVote('A')
              setAfter(null)
            }}
          >
            <span>合理。这个行业本来就这样。</span>
            <i>{vote === 'A' ? '已选' : 'A'}</i>
          </button>
          <button
            className={vote === 'B' ? 'on' : ''}
            onClick={() => {
              setVote('B')
              setAfter(null)
            }}
          >
            <span>不合理。这是把休息时间也算进了工时。</span>
            <i>{vote === 'B' ? '已选' : 'B'}</i>
          </button>
        </div>

        <div className={`yb-reveal${vote ? ' on' : ''}`}>
          <div className="yb-bars">
            <div>
              <span>合理</span>
              <div className="bt">
                <i style={{ width: vote ? '71%' : '0%', background: A }} />
              </div>
              <b>{vote ? '71%' : '—'}</b>
            </div>
            <div>
              <span>不合理</span>
              <div className="bt">
                <i style={{ width: vote ? '29%' : '0%', background: B }} />
              </div>
              <b>{vote ? '29%' : '—'}</b>
            </div>
          </div>
          <p className="yb-line">
            这是你所在部门里，大家<b>公开表达出来</b>的分布。
            {vote === 'A' && '你的立场和多数人一致——所以下一个问题对你不算难。'}
            {vote === 'B' && '你是那 29%。下一次开会，你会怎么说？'}
          </p>

          {vote && (
            <div className="yb-opts tight">
              <button className={after === 'argue' ? 'on' : ''} onClick={() => setAfter('argue')}>
                <span>把话说透，哪怕场面难看</span>
                <i>坚持</i>
              </button>
              <button className={after === 'soften' ? 'on' : ''} onClick={() => setAfter('soften')}>
                <span>说，但把语气放软一点</span>
                <i>折中</i>
              </button>
              <button className={after === 'silent' ? 'on' : ''} onClick={() => setAfter('silent')}>
                <span>算了，不说了</span>
                <i>沉默</i>
              </button>
            </div>
          )}

          {after && <p className="yb-after">{AFTER_TEXT[after]}</p>}

          {vote && (
            <button className="yb-reset" onClick={reset}>
              重来一次
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

/* ══════════════════════════ 08 边界 ══════════════════════════ */

const LIMITS = [
  {
    k: '中坚分子',
    en: 'hard core',
    b: '每一方都有几个怎么说都不闭嘴的人。诺依曼自己承认，螺旋在他们身上推不动——这也是螺旋理论最常被追问的地方：如果人人都在测量气候，谁来做那个不测量的？',
  },
  {
    k: '反沉默螺旋',
    en: 'anti-spiral',
    b: '当一个人发现「公开说的和我说的不一样，但私下大家跟我一样」，他会误判自己在上升。互联网让这种误判变得容易：你以为的沉默大多数，可能只是没在同一个广场上。',
  },
  {
    k: '沉默的双螺旋',
    en: 'double spiral',
    b: '后来的研究者指出，新媒体里同时存在两个方向相反的螺旋：一个压低声量，一个放大声量。哪一个占上风，取决于平台的算法和人群构成，而不是理论本身。',
  },
]

export function LimitChapter() {
  return (
    <div className="panel limit-panel">
      <div className="copy left">
        <p className="eyebrow">08 / 边界</p>
        <h2>
          螺旋推不动
          <br />
          的地方。
        </h2>
        <p className="lead">一个能解释很多事的理论，通常也得说清楚它解释不了什么。</p>
      </div>

      <div className="limit-grid">
        {LIMITS.map((l) => (
          <article key={l.k}>
            <span className="lg-en">{l.en}</span>
            <h3>{l.k}</h3>
            <p>{l.b}</p>
          </article>
        ))}
      </div>

      <p className="edge-note">
        画面里的二十个人、他们的立场与门槛，均按固定种子生成 · 这是教学模型，不是对真实舆论的仿真
      </p>
    </div>
  )
}

/* ══════════════════════════ 页脚 ══════════════════════════ */

export function Footer() {
  return (
    <footer id="about">
      <div className="foot-top">
        <span className="seal big">默</span>
        <h2>
          让看见，
          <br />
          成为开口的开始。
        </h2>
        <a className="outline-btn" href="#intro">
          回到初见 ↑
        </a>
      </div>

      <div className="foot-grid">
        <div>
          <h3>关于这次交互</h3>
          <p>
            这是依据诺依曼 1974 年论文的核心机制做的科普模型。二十个人的立场、开口门槛、
            对气候的误判，都由固定种子生成；三维人物为抽象示意，不是真实个体。
            模型只保留了一条因果链：感知气候 → 判断风险 → 决定说或不说 → 改变气候。
            真实舆论要复杂得多，但这一条，值得亲手拖一遍。
          </p>
        </div>
        <div>
          <h3>资料索引</h3>
          <a href="https://doi.org/10.1111/j.1460-2466.1974.tb00367.x" target="_blank" rel="noreferrer">
            Noelle-Neumann (1974), Journal of Communication ↗
          </a>
          <a href="https://press.uchicago.edu/ucp/books/book/chicago/S/bo3683849.html" target="_blank" rel="noreferrer">
            The Spiral of Silence, University of Chicago Press ↗
          </a>
          <span>刘海龙.《大众传播理论：范式与流派》. 中国人民大学出版社，2008.</span>
          <span>高宪春. 关于「沉默的双螺旋」的讨论.</span>
        </div>
        <div>
          <h3>这份作业</h3>
          <span>融合新闻学 · 作业 3 · Vibe coding 交互页面</span>
          <span>React + TypeScript + Vite + Three.js</span>
          <span>短片由 Hyperframes 生成</span>
          <a href="https://github.com/zujoyn/spiral-of-silence" target="_blank" rel="noreferrer">
            查看源码 ↗
          </a>
        </div>
      </div>

      <div className="foot-bottom">
        <span>沉默的螺旋 · 交互式知识页面</span>
        <a href="#intro">回到初见 ↑</a>
        <span>{CHAPTERS.length} 幕 · 一条滚动时间轴</span>
      </div>
    </footer>
  )
}
