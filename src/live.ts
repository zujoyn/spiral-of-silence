/**
 * 章节与镜头脚本
 *
 * 页面不是「一节一节翻」，而是一条连续的滚动时间轴：
 * scrollT 是浮点数 0 → CHAPTERS.length-1，整数部分是章节，小数部分是该章的进度。
 * 相机、人群状态都从 scrollT 推出来，所以往回滚，画面会原样倒回去。
 */

export const CHAPTERS = [
  { id: 'intro', num: '01', name: '初见', label: '初见' },
  { id: 'climate', num: '02', name: '气候', label: '意见气候' },
  { id: 'tighten', num: '03', name: '收紧', label: '螺旋收紧' },
  { id: 'parts', num: '04', name: '拆解', label: '四个零件' },
  { id: 'film', num: '05', name: '短片', label: '四十一秒' },
  { id: 'voice', num: '06', name: '声量', label: '两条曲线' },
  { id: 'you', num: '07', name: '轮到你', label: '换你站进来' },
  { id: 'limit', num: '08', name: '边界', label: '螺旋推不动的地方' },
] as const

export type CameraKey = {
  /** 到中心的距离 */
  r: number
  /** 视线落点横向偏移：正数把人群推向画面左侧，给右边的文字留地方 */
  tx: number
  /** 极角：0 是正上方俯视，π/2 是平视 */
  phi: number
  /** 方位角 */
  theta: number
  /** 视线落点的高度 */
  ty: number
  fov: number
}

/** 每一章的机位。滚动到哪，镜头推到哪。 */
export const CAMERA: CameraKey[] = [
  { r: 19.0, phi: 1.28, theta: -0.3, tx: 0.0, ty: 1.55, fov: 32 }, // 01 初见：低机位远观
  { r: 19.0, phi: 1.12, theta: 0.4, tx: 2.0, ty: 1.5, fov: 36 }, // 02 气候：人群让到左上
  { r: 17.0, phi: 1.0, theta: -0.14, tx: 1.6, ty: 1.5, fov: 36 }, // 03 收紧：正一点
  { r: 10.6, phi: 1.14, theta: 0.95, tx: 2.3, ty: 1.1, fov: 40 }, // 04 拆解：偏左，右边留给标签
  { r: 24.0, phi: 1.15, theta: 0.12, tx: 3.2, ty: 1.0, fov: 32 }, // 05 短片：退开，把右半让给屏幕
  { r: 42.0, phi: 0.5, theta: 0.0, tx: 5.6, ty: 0.05, fov: 26 }, // 06 声量：近乎俯视，缩成背景
  { r: 18.0, phi: 1.28, theta: 0.0, tx: 2.2, ty: 1.2, fov: 36 }, // 07 轮到你：平视，面对观众
  { r: 26.0, phi: 1.02, theta: -0.45, tx: 1.0, ty: 1.6, fov: 30 }, // 08 边界：退远，把下半留给三栏
]

/** 自由观场里的四个固定机位 */
export const VIEWS = {
  overall: { r: 21.0, phi: 1.14, theta: 0.0, tx: 0.0, ty: 1.1, fov: 34 },
  top: { r: 17.0, phi: 0.3, theta: 0.0, tx: 0.0, ty: 0.1, fov: 34 },
  front: { r: 14.0, phi: 1.44, theta: 0.0, tx: 0.0, ty: 1.2, fov: 38 },
  near: { r: 7.5, phi: 1.18, theta: 0.7, tx: 0.0, ty: 1.05, fov: 44 },
} as const

export type ViewName = keyof typeof VIEWS

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t

export function easeInOut(t: number) {
  const x = clamp(t, 0, 1)
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2
}

/** 平滑一点，避免章节切换时镜头一激灵 */
export function smooth(t: number) {
  const x = clamp(t, 0, 1)
  return x * x * (3 - 2 * x)
}

/**
 * 每一章的「意见气候」
 * 01 势均力敌 → 02 交给你 → 03 推到极端 → 04/05/06 保持 → 07 拨回中间，把决定权交回
 */
export function climateFor(chapter: number, progress: number, user: number) {
  if (chapter <= 0) return 0.5
  if (chapter === 1) return user
  if (chapter === 2) return lerp(user, 0.93, easeInOut(clamp(progress / 0.3, 0, 1)))
  if (chapter <= 5) return 0.93
  return 0.5
}

/** 两章之间插值机位。前半程站住不动，后半程才推走 */
export function cameraAt(scrollT: number): CameraKey {
  const i = clamp(Math.floor(scrollT), 0, CAMERA.length - 1)
  const j = clamp(i + 1, 0, CAMERA.length - 1)
  const raw = clamp(scrollT - i, 0, 1)
  const f = smooth(clamp((raw - 0.45) / 0.55, 0, 1))
  const a = CAMERA[i]
  const b = CAMERA[j]
  return {
    r: lerp(a.r, b.r, f),
    tx: lerp(a.tx, b.tx, f),
    phi: lerp(a.phi, b.phi, f),
    theta: lerp(a.theta, b.theta, f),
    ty: lerp(a.ty, b.ty, f),
    fov: lerp(a.fov, b.fov, f),
  }
}
