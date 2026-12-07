import { ROSTER, voiceStrength } from '../scene/roster'
import { clamp, type ViewName } from '../live'

type Props = {
  climate: number
  setClimate: (v: number) => void
  selected: number | null
  onSelect: (v: number | null) => void
  view: ViewName
  setView: (v: ViewName) => void
  showThreshold: boolean
  setShowThreshold: (v: boolean) => void
  autoRotate: boolean
  setAutoRotate: (v: boolean) => void
  onClose: () => void
}

const VIEW_LABELS: { k: ViewName; l: string }[] = [
  { k: 'overall', l: '全貌' },
  { k: 'top', l: '俯视' },
  { k: 'front', l: '平视' },
  { k: 'near', l: '近看' },
]

export default function Explorer({
  climate,
  setClimate,
  selected,
  onSelect,
  view,
  setView,
  showThreshold,
  setShowThreshold,
  autoRotate,
  setAutoRotate,
  onClose,
}: Props) {
  const sel = selected === null ? null : ROSTER.find((p) => p.id === selected)
  const talking = ROSTER.filter((p) => voiceStrength(p, climate) > 0.02).length

  return (
    <div className="explorer" role="dialog" aria-modal="true" aria-labelledby="explorer-title">
      <div className="ex-top">
        <div>
          <p className="eyebrow">三维人群漫游</p>
          <h2 id="explorer-title">把气候，交给你。</h2>
        </div>
        <button className="round-btn" onClick={onClose} aria-label="退出自由观场">
          ×
        </button>
      </div>

      <aside className="ex-panel">
        <p className="eyebrow">观察工具</p>

        <div className="segmented">
          {VIEW_LABELS.map((v) => (
            <button key={v.k} className={view === v.k ? 'active' : ''} onClick={() => setView(v.k)}>
              {v.l}
            </button>
          ))}
        </div>

        <label className="range-label" htmlFor="ex-climate">
          意见气候 <output>{Math.round(climate * 100)}%</output>
        </label>
        <input
          id="ex-climate"
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={climate}
          onChange={(e) => setClimate(Number(e.target.value))}
        />

        <div className="switches">
          <button aria-pressed={showThreshold} onClick={() => setShowThreshold(!showThreshold)}>
            <span>显示开口门槛</span>
            <i />
          </button>
          <button aria-pressed={autoRotate} onClick={() => setAutoRotate(!autoRotate)}>
            <span>缓慢旋转</span>
            <i />
          </button>
        </div>

        <label className="range-label" htmlFor="ex-person">
          看某一个人
        </label>
        <select id="ex-person" value={selected ?? ''} onChange={(e) => onSelect(e.target.value === '' ? null : Number(e.target.value))}>
          <option value="">不选</option>
          {ROSTER.map((p, i) => (
            <option key={p.id} value={p.id}>
              第 {i + 1} 人 · {p.stance === 'A' ? '支持' : '反对'}
              {p.hardCore ? ' · 中坚' : ''}
            </option>
          ))}
        </select>

        <button
          className="outline-btn small"
          onClick={() => {
            onSelect(null)
            setView('overall')
            setShowThreshold(false)
            setAutoRotate(false)
            setClimate(0.5)
          }}
        >
          恢复初始视角 ↺
        </button>

        <p className="note">
          拖动旋转，滚轮或双指缩放。
          <br />
          点一个人，看他心里的账。
        </p>
      </aside>

      <aside className={`ex-person${sel ? ' on' : ''}`}>
        {sel ? (
          <>
            <span className="ic-tag" style={{ color: sel.stance === 'A' ? '#c1502f' : '#2f6a8a' }}>
              {sel.stance === 'A' ? '支持' : '反对'}
              {sel.hardCore ? ' · 中坚分子' : ''}
            </span>
            <b>{sel.hardCore ? '他照说不误' : voiceStrength(sel, climate) > 0.02 ? '他开口了' : '他把话咽回去了'}</b>
            <p>
              感知本方 {Math.round(clamp((sel.stance === 'A' ? climate : 1 - climate) + sel.bias, 0, 1) * 100)}%
              ／门槛 {Math.round(sel.threshold * 100)}%
            </p>
          </>
        ) : (
          <p className="ic-empty">在场景里点任意一个人。</p>
        )}
      </aside>

      <div className="ex-bottom">
        <span>
          当前气候 {Math.round(climate * 100)}% · {talking} / 20 人在开口
        </span>
        <span>教学模型 · 非真实调查数据</span>
      </div>
    </div>
  )
}
