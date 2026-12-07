import { useMemo, useState } from 'react'

const W = 900
const H = 380
const PAD = { l: 74, r: 96, t: 40, b: 56 }

const X0 = PAD.l
const X1 = W - PAD.r
const Y0 = H - PAD.b
const Y1 = PAD.t

const MAX_WEEK = 12

const sx = (week: number) => X0 + (week / MAX_WEEK) * (X1 - X0)
const sy = (v: number) => Y0 - v * (Y0 - Y1)

function smooth(u: number) {
  return u * u * (3 - 2 * u)
}

function majority(u: number) {
  return 0.5 + 0.44 * smooth(u)
}
function minority(u: number) {
  return Math.max(0.04, 0.5 - 0.46 * Math.pow(smooth(u), 0.78))
}

export default function SpiralChart() {
  const [week, setWeek] = useState(6)

  const { pathMaj, pathMin } = useMemo(() => {
    const N = 80
    let pm = ''
    let pn = ''
    for (let i = 0; i <= N; i++) {
      const u = i / N
      const w = u * MAX_WEEK
      pm += `${i === 0 ? 'M' : 'L'}${sx(w).toFixed(1)},${sy(majority(u)).toFixed(1)}`
      pn += `${i === 0 ? 'M' : 'L'}${sx(w).toFixed(1)},${sy(minority(u)).toFixed(1)}`
    }
    return { pathMaj: pm, pathMin: pn }
  }, [])

  const u = week / MAX_WEEK
  const mv = majority(u)
  const nv = minority(u)
  const cx = sx(week)

  return (
    <section id="curve">
      <div className="wrap">
        <div className="sec-head">
          <span className="num">03 / 时间</span>
          <h2>声音是怎么被卷进去的</h2>
        </div>
        <p className="sec-sub">
          把时间拉长看。两条曲线之间的距离，就是「沉默」的厚度。
          注意那条水平的虚线——<strong>两边的实际人数从头到尾都是十比十</strong>，改变的只有一件事：谁还在说话。
        </p>

        <div className="chart-shell">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="多数派声音随时间的上升曲线与少数派声音的衰减曲线">
            {/* 网格 */}
            {[0, 0.25, 0.5, 0.75, 1].map((v) => (
              <g key={v}>
                <line x1={X0} y1={sy(v)} x2={X1} y2={sy(v)} stroke="#e7e0d3" strokeWidth="1" />
                <text x={X0 - 14} y={sy(v) + 4} textAnchor="end" fontSize="11" fill="#8c8474" fontFamily="monospace">
                  {v.toFixed(2)}
                </text>
              </g>
            ))}
            {[0, 3, 6, 9, 12].map((w) => (
              <g key={w}>
                <line x1={sx(w)} y1={Y0} x2={sx(w)} y2={Y0 + 6} stroke="#c9c0ae" strokeWidth="1" />
                <text x={sx(w)} y={Y0 + 24} textAnchor="middle" fontSize="11" fill="#8c8474" fontFamily="monospace">
                  第 {w} 周
                </text>
              </g>
            ))}

            {/* 实际人数：恒定 */}
            <line x1={X0} y1={sy(0.5)} x2={X1} y2={sy(0.5)} stroke="#b8ae9d" strokeWidth="1.2" strokeDasharray="2 5" />
            <text x={X1 + 12} y={sy(0.5) + 4} fontSize="10.5" fill="#8c8474" fontFamily="monospace">
              实际人数
            </text>
            <text x={X1 + 12} y={sy(0.5) + 20} fontSize="10.5" fill="#8c8474" fontFamily="monospace">
              10 : 10
            </text>

            {/* 两条声量曲线 */}
            <path d={pathMaj} fill="none" stroke="#bf5a3c" strokeWidth="2.4" strokeLinecap="round" />
            <path d={pathMin} fill="none" stroke="#3d6b82" strokeWidth="2.4" strokeLinecap="round" />

            <text
              x={sx(8.6)}
              y={sy(0.93)}
              fontSize="12.5"
              fill="#bf5a3c"
              fontFamily="'PingFang SC',sans-serif"
              paintOrder="stroke"
              stroke="#f8f5ef"
              strokeWidth="4"
              strokeLinejoin="round"
            >
              多数的声音
            </text>
            <text
              x={sx(7.4)}
              y={sy(0.15)}
              fontSize="12.5"
              fill="#3d6b82"
              fontFamily="'PingFang SC',sans-serif"
              paintOrder="stroke"
              stroke="#f8f5ef"
              strokeWidth="4"
              strokeLinejoin="round"
            >
              少数的声音
            </text>

            {/* 竖向游标 */}
            <line x1={cx} y1={Y1} x2={cx} y2={Y0} stroke="#a8802c" strokeWidth="1" strokeDasharray="3 4" opacity="0.85" />
            <circle cx={cx} cy={sy(mv)} r="4.5" fill="#bf5a3c" stroke="#f8f5ef" strokeWidth="2" />
            <circle cx={cx} cy={sy(nv)} r="4.5" fill="#3d6b82" stroke="#f8f5ef" strokeWidth="2" />

            {/* 差距标注 */}
            <line x1={cx + 8} y1={sy(mv)} x2={cx + 8} y2={sy(nv)} stroke="#2b2721" strokeWidth="1" opacity="0.35" />
            <text x={cx + 16} y={(sy(mv) + sy(nv)) / 2 + 4} fontSize="10.5" fill="#57503f" fontFamily="monospace">
              差 {(mv - nv).toFixed(2)}
            </text>
          </svg>

          <div className="chart-ctrl">
            <div className="chart-ctrl-top">
              <span className="tlabel">拖动看某一周</span>
              <span className="tval">
                第 {week.toFixed(1)} 周 · 多数 <b style={{ color: '#bf5a3c' }}>{mv.toFixed(2)}</b> · 少数{' '}
                <b style={{ color: '#3d6b82' }}>{nv.toFixed(2)}</b>
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={MAX_WEEK}
              step={0.25}
              value={week}
              onChange={(e) => setWeek(Number(e.target.value))}
              aria-label="时间轴"
            />
          </div>
        </div>

        <p className="lede" style={{ marginTop: 26 }}>
          曲线的形状不是随手画的：多数派的声量涨得慢，因为它要一个接一个地确认「我是安全的」；
          少数派的声量掉得快，因为第一个人闭嘴之后，第二个人的判断依据就少了一分。
          螺旋之所以转得起来，靠的正是这个不对称。
        </p>
      </div>
    </section>
  )
}
