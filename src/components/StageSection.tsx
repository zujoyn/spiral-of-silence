import { useEffect, useRef, useState } from 'react'
import CrowdScene from '../scene/CrowdScene'
import { ROSTER, voiceStrength, perceivedShare, explain } from '../scene/roster'

function voiceTotal(stance: 'A' | 'B', climate: number) {
  const group = ROSTER.filter((p) => p.stance === stance)
  return group.reduce((acc, p) => acc + voiceStrength(p, climate), 0) / group.length
}

const PRESETS = [
  { label: '势均力敌', v: 0.5 },
  { label: '多数已定', v: 0.68 },
  { label: '一边倒', v: 0.87 },
]

export default function StageSection() {
  const [climate, setClimate] = useState(0.55)
  const [sel, setSel] = useState<number | null>(null)
  const [playing, setPlaying] = useState(false)

  const stageRef = useRef<HTMLDivElement>(null)
  const shellRef = useRef<HTMLDivElement>(null)
  const overlayRef = useRef<SVGSVGElement>(null)

  // 自动演示：让课堂上的观众看着螺旋自己转起来
  useEffect(() => {
    if (!playing) return
    let raf = 0
    const start = performance.now()
    const from = 0.5
    const to = 0.9
    const dur = 7000
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / dur)
      const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
      setClimate(from + (to - from) * e)
      if (t < 1) raf = requestAnimationFrame(step)
      else setPlaying(false)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [playing])

  const speaking = ROSTER.filter((p) => voiceStrength(p, climate) > 0.08).length
  const va = voiceTotal('A', climate)
  const vb = voiceTotal('B', climate)
  const selected = sel === null ? null : ROSTER[sel]

  return (
    <section className="stage-section" id="model">
      <div className="wrap">
        <div className="sec-head">
          <span className="num">01 / 模型</span>
          <h2>一个可以走进去的现场</h2>
        </div>
        <p className="sec-sub">
          二十个人围着一块牌子。牌子上写着一个没有标准答案的问题。你已经知道谁支持、谁反对，
          但你不知道——在当下这个「意见气候」里，谁敢把自己的态度说出口。
          <strong>拖动滑块，改变他们认为的多数意见。</strong>
        </p>

        <div className="stage" ref={stageRef}>
          <div className="canvas-shell" ref={shellRef}>
            <CrowdScene
              climate={climate}
              selectedId={sel}
              onSelect={setSel}
              stageRef={stageRef}
              shellRef={shellRef}
              overlayRef={overlayRef}
            />

            <div className="readout">
              意见气候 · 支持方被感知占比
              <div className="big">{Math.round(climate * 100)}%</div>
              正在开口 <span>{speaking}</span> / 20 人
            </div>

            <div className="canvas-hint">
              <b>拖动</b> 旋转视角 · <b>滚轮</b> 缩放 · <b>点人</b> 看他的判断
            </div>
          </div>

          <aside className="panel">
            <div className="slider-block">
              <label htmlFor="climate">
                你觉得多数人站在哪一边
                <output>{Math.round(climate * 100)}%</output>
              </label>
              <input
                id="climate"
                type="range"
                min={0}
                max={100}
                step={1}
                value={Math.round(climate * 100)}
                onChange={(e) => {
                  setPlaying(false)
                  setClimate(Number(e.target.value) / 100)
                }}
              />
              <div className="slider-ticks">
                <span>都反对</span>
                <span>对半</span>
                <span>都支持</span>
              </div>
            </div>

            <div>
              <h3>
                两个阵营的声音 <em>0 – 1</em>
              </h3>
              <div className="bars">
                <div className="bar-row">
                  <span className="tag">支持方</span>
                  <div className="bar-track">
                    <div className="bar-fill a" style={{ width: `${va * 100}%` }} />
                  </div>
                  <span className="val">{va.toFixed(2)}</span>
                </div>
                <div className="bar-row">
                  <span className="tag">反对方</span>
                  <div className="bar-track">
                    <div className="bar-fill b" style={{ width: `${vb * 100}%` }} />
                  </div>
                  <span className="val">{vb.toFixed(2)}</span>
                </div>
              </div>
              <p className="note" style={{ marginTop: 12 }}>
                条形是「这一方平均有多少人在公开说话」。注意：两边的<b>实际人数</b>始终是 10 比 10。
                变的是他们敢不敢把话说出来。
              </p>
            </div>

            <div>
              <h3>
                快速跳到某个状态 <em>预设</em>
              </h3>
              <div className="presets">
                {PRESETS.map((p) => (
                  <button
                    key={p.label}
                    className={Math.abs(climate - p.v) < 0.005 ? 'on' : ''}
                    onClick={() => {
                      setPlaying(false)
                      setClimate(p.v)
                    }}
                  >
                    {p.label}
                  </button>
                ))}
                <button onClick={() => setPlaying(true)} disabled={playing}>
                  {playing ? '螺旋进行中…' : '▶ 播放螺旋'}
                </button>
              </div>
            </div>

            <div>
              <h3>
                他被孤立了吗 <em>点选</em>
              </h3>
              {selected ? (
                <div className="inspect-card">
                  <div className="who">
                    <i>NO. {String(selected.id).padStart(2, '0')}</i>
                    <i>{selected.stance === 'A' ? '支持方' : '反对方'}</i>
                  </div>
                  <div className="stance" style={{ color: selected.stance === 'A' ? 'var(--a)' : 'var(--b)' }}>
                    {voiceStrength(selected, climate) > 0.08
                      ? '他把话说出来了'
                      : voiceStrength(selected, climate) > 0
                      ? '他说了一半'
                      : '他把话咽回去了'}
                  </div>
                  <p className="explain">{explain(selected, climate)}</p>
                  <div className="kv">
                    <div>
                      感知本方占比
                      <b>{Math.round(perceivedShare(selected, climate) * 100)}%</b>
                    </div>
                    <div>
                      开口门槛
                      <b>{selected.hardCore ? '——' : `${Math.round(selected.threshold * 100)}%`}</b>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="inspect-card">
                  <div className="inspect-empty">
                    点一个人。<br />
                    看他自己怎么算这笔账。
                  </div>
                </div>
              )}
            </div>

            <div className="legend">
              <div>
                <span className="sw" style={{ background: 'var(--a)' }} />
                支持方 · 赭
              </div>
              <div>
                <span className="sw" style={{ background: 'var(--b)' }} />
                反对方 · 靛
              </div>
              <div>
                <span className="sw" style={{ background: '#b8ae9d' }} />
                灰色 = 已经沉默的人
              </div>
              <p className="note">
                三个人是「中坚分子」：无论气候多不利，他们都照说不误。诺依曼自己承认，
                螺旋在他们身上推不动。
              </p>
            </div>
          </aside>

          <svg className="anchor-layer" ref={overlayRef} aria-hidden="true">
            <line id="sel-line" stroke="#8c8474" strokeWidth="1" strokeDasharray="4 4" opacity="0" />
            <circle id="sel-dot" r="3.5" fill="#a8802c" opacity="0" />
          </svg>
        </div>
      </div>
    </section>
  )
}
