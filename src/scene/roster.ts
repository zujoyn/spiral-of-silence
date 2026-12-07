/**
 * 人群模型（确定性，无 Math.random）
 *
 * 每个个体有：立场、孤立恐惧阈值、是否中坚分子。
 * 输入的是「他感知到的、自己这一方的支持比例」perceived，
 * perceived 高于自己的阈值 → 敢开口；低于 → 沉下去。
 */

export type Stance = 'A' | 'B'

export interface Person {
  id: number
  stance: Stance
  /** 他能承受并愿意开口所需的「本方占比」，0.44 ~ 0.66 */
  threshold: number
  /** 中坚分子：任何气候下都不闭嘴 */
  hardCore: boolean
  angle: number
  /** 站位半径的微小差异，避免看起来像复制粘贴 */
  radiusJitter: number
  /** 个体对气候的误判，±0.05 */
  bias: number
}

function mulberry32(seed: number) {
  let a = seed >>> 0
  return function () {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const ROSTER: Person[] = (() => {
  const rnd = mulberry32(20261207)
  const n = 20
  const out: Person[] = []
  for (let i = 0; i < n; i++) {
    // 站在圆周上，A / B 交错，避免同色抱团
    const stance: Stance = i % 2 === 0 ? 'A' : 'B'
    const hardCore = i === 3 || i === 14 || i === 19
    out.push({
      id: i,
      stance,
      threshold: 0.44 + rnd() * 0.22,
      hardCore,
      angle: (i / n) * Math.PI * 2 - Math.PI / 2,
      radiusJitter: (rnd() - 0.5) * 0.55,
      bias: (rnd() - 0.5) * 0.1,
    })
  }
  return out
})()

/** 他对「本方占多数」的感知 */
export function perceivedShare(p: Person, climate: number): number {
  const raw = p.stance === 'A' ? climate : 1 - climate
  return Math.min(1, Math.max(0, raw + p.bias))
}

/** 0 = 完全沉默，1 = 理直气壮地说话 */
export function voiceStrength(p: Person, climate: number): number {
  if (p.hardCore) return 1
  const m = perceivedShare(p, climate)
  const over = m - p.threshold
  if (over <= 0) return 0
  return Math.min(1, over / 0.16)
}

/** 给一句话解释 */
export function explain(p: Person, climate: number): string {
  const m = Math.round(perceivedShare(p, climate) * 100)
  const th = Math.round(p.threshold * 100)
  const mine = p.stance === 'A' ? '支持' : '反对'

  if (p.hardCore) {
    return `他是少数派里的「中坚分子」：即使只有 ${m}% 的人和他站在一起，他仍然每天开口。诺依曼承认这种人存在，螺旋在他们身上推不动。`
  }
  if (m > th) {
    return `他${mine}，并判断本方有 ${m}% 的人，高于他能承受的 ${th}% 门槛，于是选择公开说话。`
  }
  return `他${mine}，但判断本方只有 ${m}% 的人，低于 ${th}% 的门槛。他不觉得自己错，只是觉得说出来会被孤立，于是把话咽了回去。`
}
