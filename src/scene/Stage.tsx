import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { ROSTER, voiceStrength, type Person } from './roster'
import { CAMERA, VIEWS, cameraAt, clamp, climateFor, lerp, smooth, type ViewName } from '../live'

type Props = {
  live: React.MutableRefObject<{ scrollT: number; chapter: number; progress: number }>
  climate: number
  selected: number | null
  onSelect: (id: number | null) => void
  exploring: boolean
  interactive: boolean
  view: ViewName
  showThreshold: boolean
  autoRotate: boolean
  onReady: () => void
  onPart: (id: string | null) => void
  activePart: string | null
}

const C_A = new THREE.Color('#c1502f')
const C_B = new THREE.Color('#2f6a8a')
const C_MUTE = new THREE.Color('#a9a598')

/** 四个构件标签的落点（屏幕百分比） */
const LABELS = [
  { id: 'lbl-sense', x: 61, y: 17 },
  { id: 'lbl-threshold', x: 65, y: 38 },
  { id: 'lbl-climate', x: 36, y: 86 },
  { id: 'lbl-spiral', x: 74, y: 62 },
]

const LABEL_TEXT: Record<string, { title: string; sub: string }> = {
  'lbl-sense': { title: '准统计官能', sub: '他估出「我这边有多少人」' },
  'lbl-threshold': { title: '开口门槛', sub: '低于这条线，就不说' },
  'lbl-climate': { title: '意见气候', sub: '大家以为的分布' },
  'lbl-spiral': { title: '螺旋', sub: '他从公共视野里退出去' },
}

type PersonState = {
  person: Person
  group: THREE.Group
  body: THREE.Mesh
  head: THREE.Mesh
  ring: THREE.Mesh
  hit: THREE.Mesh
  matBody: THREE.MeshStandardMaterial
  matHead: THREE.MeshStandardMaterial
  matRing: THREE.MeshBasicMaterial
  matSel: THREE.MeshBasicMaterial
  selRing: THREE.Mesh
  thRing: THREE.Mesh
  baseColor: THREE.Color
  phase: number
  cur: { lift: number; tilt: number; squash: number; sat: number; ringScale: number; ringOp: number }
}

function targetFor(p: Person, climate: number) {
  const raw = voiceStrength(p, climate)
  const s = Math.sqrt(raw)
  return {
    lift: -0.2 * (1 - s),
    tilt: -0.24 * s + 0.44 * (1 - s),
    squash: 0.8 + 0.24 * s,
    sat: s,
    ringScale: 0.8 + 0.8 * s,
    ringOp: 0.45 * s,
  }
}

function makeQuestionTexture() {
  const w = 640
  const h = 340
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#fbf8f2'
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = '#d3cab8'
  ctx.lineWidth = 5
  ctx.strokeRect(4, 4, w - 8, h - 8)
  ctx.fillStyle = '#a8802c'
  ctx.font = '500 22px "SFMono-Regular", Consolas, monospace'
  ctx.textAlign = 'center'
  ctx.fillText('争 议 议 题', w / 2, 58)
  ctx.fillStyle = '#241f19'
  ctx.font = '600 56px "Songti SC", "SimSun", serif'
  ctx.fillText('校园电动车禁令', w / 2, 152)
  ctx.fillText('支持，还是反对？', w / 2, 226)
  ctx.fillStyle = '#8c8474'
  ctx.font = '400 21px "PingFang SC", "Microsoft YaHei", sans-serif'
  ctx.fillText('—— 一个没有标准答案的问题 ——', w / 2, 292)

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

export default function Stage({
  live,
  climate,
  selected,
  onSelect,
  exploring,
  interactive,
  view,
  showThreshold,
  autoRotate,
  onReady,
  onPart,
  activePart,
}: Props) {
  const hostRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const climateRef = useRef(climate)
  const selectedRef = useRef(selected)
  const onSelectRef = useRef(onSelect)
  const exploringRef = useRef(exploring)
  const viewRef = useRef(view)
  const thresholdRef = useRef(showThreshold)
  const autoRotateRef = useRef(autoRotate)

  climateRef.current = climate
  selectedRef.current = selected
  onSelectRef.current = onSelect
  exploringRef.current = exploring
  viewRef.current = view
  thresholdRef.current = showThreshold
  autoRotateRef.current = autoRotate

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 240)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.toneMapping = THREE.NoToneMapping
    renderer.outputColorSpace = THREE.SRGBColorSpace
    host.appendChild(renderer.domElement)

    /* ---------------- 光 ---------------- */
    scene.add(new THREE.HemisphereLight(0xffffff, 0xe9e4d9, 1.3))

    const key = new THREE.DirectionalLight(0xfff8ec, 1.35)
    key.position.set(7, 13, 8)
    key.castShadow = true
    key.shadow.mapSize.set(2048, 2048)
    key.shadow.camera.left = -10
    key.shadow.camera.right = 10
    key.shadow.camera.top = 10
    key.shadow.camera.bottom = -10
    key.shadow.camera.near = 1
    key.shadow.camera.far = 40
    key.shadow.bias = -0.0006
    key.shadow.radius = 3
    scene.add(key)

    const fill = new THREE.DirectionalLight(0xe4eef4, 0.4)
    fill.position.set(-8, 6, -7)
    scene.add(fill)

    /* ---------------- 地台 ---------------- */
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(5.6, 96),
      new THREE.MeshStandardMaterial({ color: 0xfaf7f0, roughness: 0.98, metalness: 0 })
    )
    ground.rotation.x = -Math.PI / 2
    ground.receiveShadow = true
    scene.add(ground)

    const rim = new THREE.Mesh(
      new THREE.RingGeometry(5.52, 5.6, 128),
      new THREE.MeshBasicMaterial({ color: 0xd8cfbc, side: THREE.DoubleSide })
    )
    rim.rotation.x = -Math.PI / 2
    rim.position.y = 0.002
    scene.add(rim)

    for (const r of [1.9, 2.9, 4.35]) {
      const c = new THREE.Mesh(
        new THREE.RingGeometry(r, r + 0.01, 160),
        new THREE.MeshBasicMaterial({ color: 0xe3dbcb, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
      )
      c.rotation.x = -Math.PI / 2
      c.position.y = 0.003
      scene.add(c)
    }

    // 地面上的一道螺旋线：第 03 章才浮出来
    const spiralPts: THREE.Vector3[] = []
    for (let a = 0; a < Math.PI * 5.6; a += 0.05) {
      const rr = 0.55 + a * 0.36
      if (rr > 5.4) break
      spiralPts.push(new THREE.Vector3(Math.cos(a) * rr, 0.006, Math.sin(a) * rr))
    }
    const spiralGeo = new THREE.BufferGeometry().setFromPoints(spiralPts)
    const spiralMat = new THREE.LineBasicMaterial({ color: 0xa8802c, transparent: true, opacity: 0 })
    const spiralLine = new THREE.Line(spiralGeo, spiralMat)
    scene.add(spiralLine)

    /* ---------------- 中心的议题碑 ---------------- */
    const podium = new THREE.Mesh(
      new THREE.CylinderGeometry(0.76, 0.82, 0.11, 48),
      new THREE.MeshStandardMaterial({ color: 0xf1ebdf, roughness: 0.94 })
    )
    podium.position.y = 0.055
    podium.castShadow = true
    podium.receiveShadow = true
    scene.add(podium)

    const board = new THREE.Mesh(
      new THREE.PlaneGeometry(2.34, 1.24),
      new THREE.MeshStandardMaterial({ map: makeQuestionTexture(), roughness: 0.96, side: THREE.DoubleSide })
    )
    board.position.set(0, 0.74, 0)
    board.rotation.x = -0.30
    board.castShadow = true
    scene.add(board)

    for (const sx of [-0.88, 0.88]) {
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.02, 0.02, 1.34, 8),
        new THREE.MeshStandardMaterial({ color: 0xcfc5b2, roughness: 0.9 })
      )
      post.position.set(sx, 0.66, -0.05)
      post.castShadow = true
      scene.add(post)
    }

    /* ---------------- 人群 ---------------- */
    const bodyGeo = new THREE.CylinderGeometry(0.145, 0.275, 0.64, 16, 1)
    const headGeo = new THREE.SphereGeometry(0.175, 20, 14)
    const ringGeo = new THREE.RingGeometry(0.3, 0.345, 40)
    const hitGeo = new THREE.CylinderGeometry(0.46, 0.52, 1.25, 10)
    const hitMat = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })

    const states: PersonState[] = ROSTER.map((p) => {
      const group = new THREE.Group()
      const baseColor = p.stance === 'A' ? C_A.clone() : C_B.clone()

      const matBody = new THREE.MeshStandardMaterial({ color: baseColor.clone(), roughness: 0.85, metalness: 0.02 })
      const body = new THREE.Mesh(bodyGeo, matBody)
      body.position.y = 0.32
      body.castShadow = true
      body.receiveShadow = true
      body.userData.pid = p.id
      group.add(body)

      const matHead = new THREE.MeshStandardMaterial({ color: baseColor.clone(), roughness: 0.78, metalness: 0.02 })
      const head = new THREE.Mesh(headGeo, matHead)
      head.position.set(0, 0.78, 0)
      head.castShadow = true
      head.userData.pid = p.id
      group.add(head)

      const matRing = new THREE.MeshBasicMaterial({
        color: baseColor.clone(),
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
      const ring = new THREE.Mesh(ringGeo, matRing)
      ring.rotation.x = -Math.PI / 2
      ring.position.y = 0.008
      group.add(ring)

      const hit = new THREE.Mesh(hitGeo, hitMat)
      hit.position.y = 0.5
      hit.userData.pid = p.id
      group.add(hit)

      const matSel = new THREE.MeshBasicMaterial({
        color: 0xa8802c,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
      const selRing = new THREE.Mesh(new THREE.RingGeometry(0.58, 0.68, 56), matSel)
      selRing.rotation.x = -Math.PI / 2
      selRing.position.y = 0.014
      group.add(selRing)

      // 门槛刻度：自由观场里打开时，每人脚下多一圈虚线，标出他的开口门槛
      const thGeo = new THREE.RingGeometry(0.42, 0.445, 40)
      const matTh = new THREE.MeshBasicMaterial({
        color: 0x8a8172,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
      const thRing = new THREE.Mesh(thGeo, matTh)
      thRing.rotation.x = -Math.PI / 2
      thRing.position.y = 0.011
      group.add(thRing)

      const radius = 3.9 + p.radiusJitter * 0.7
      group.position.set(Math.cos(p.angle) * radius, 0, Math.sin(p.angle) * radius)
      group.rotation.y = -p.angle - Math.PI / 2

      scene.add(group)

      return {
        person: p,
        group,
        body,
        head,
        ring,
        hit,
        matBody,
        matHead,
        matRing,
        matSel,
        selRing,
        thRing,
        baseColor,
        phase: (p.id * 1.37) % (Math.PI * 2),
        cur: { lift: 0, tilt: 0.3, squash: 0.9, sat: 0, ringScale: 0.9, ringOp: 0 },
      }
    })

    /* ---------------- 尺寸 ---------------- */
    let aspect = 1
    const resize = () => {
      const w = host.clientWidth
      const h = host.clientHeight
      if (!w || !h) return
      aspect = w / h
      renderer.setSize(w, h)
      camera.aspect = aspect
      camera.updateProjectionMatrix()
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(host)

    /* ---------------- 交互：拖动 + 点选 ---------------- */
    const raycaster = new THREE.Raycaster()
    const ndc = new THREE.Vector2()
    let downX = 0
    let downY = 0
    let dragging = false
    let yaw = 0
    let pitch = 0
    let zoom = 1

    const onDown = (e: PointerEvent) => {
      downX = e.clientX
      downY = e.clientY
      dragging = true
      try {
        renderer.domElement.setPointerCapture(e.pointerId)
      } catch {
        /* 合成事件没有真实 pointerId，忽略 */
      }
    }
    const onMove = (e: PointerEvent) => {
      if (!dragging) return
      const dx = e.clientX - downX
      const dy = e.clientY - downY
      if (Math.abs(dx) + Math.abs(dy) < 3) return
      yaw += dx * 0.004
      pitch = clamp(pitch + dy * 0.0026, -0.38, 0.42)
      downX = e.clientX
      downY = e.clientY
    }
    const onUp = (e: PointerEvent) => {
      dragging = false
      if (Math.abs(e.clientX - downX) > 6 || Math.abs(e.clientY - downY) > 6) return
      const r = renderer.domElement.getBoundingClientRect()
      ndc.x = ((e.clientX - r.left) / r.width) * 2 - 1
      ndc.y = -((e.clientY - r.top) / r.height) * 2 + 1
      raycaster.setFromCamera(ndc, camera)
      const hit = raycaster.intersectObjects(states.map((s) => s.hit), false)[0]
      if (!hit) {
        onSelectRef.current(null)
        return
      }
      const pid = hit.object.userData.pid as number | undefined
      if (typeof pid === 'number') onSelectRef.current(pid)
    }
    const onWheel = (e: WheelEvent) => {
      if (!exploringRef.current) return
      e.preventDefault()
      zoom = clamp(zoom * (1 + e.deltaY * 0.0009), 0.55, 1.9)
    }
    const el = renderer.domElement
    el.addEventListener('pointerdown', onDown)
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerup', onUp)
    el.addEventListener('wheel', onWheel, { passive: false })

    /* ---------------- 每帧：镜头由滚动推出 ---------------- */
    const clock = new THREE.Clock()
    let raf = 0
    const tmpColor = new THREE.Color()
    const proj = new THREE.Vector3()
    const tmpTarget = new THREE.Vector3()
    const camState = { r: CAMERA[0].r, phi: CAMERA[0].phi, theta: CAMERA[0].theta, tx: CAMERA[0].tx, ty: CAMERA[0].ty, fov: CAMERA[0].fov }
    const userCam = { r: 20, phi: 1.14, theta: 0, tx: 0, ty: 1, fov: 34 }
    let firstFrame = true

    const tick = () => {
      raf = requestAnimationFrame(tick)
      const dt = Math.min(clock.getDelta(), 0.05)
      const t = clock.elapsedTime
      const k = Math.min(1, dt * 5.5)

      const { scrollT, chapter, progress } = live.current
      const exploringNow = exploringRef.current

      /* 目标机位 */
      let target = cameraAt(scrollT)
      if (exploringNow) {
        const v = VIEWS[viewRef.current] ?? VIEWS.overall
        userCam.r = lerp(userCam.r, v.r, Math.min(1, dt * 4))
        userCam.phi = lerp(userCam.phi, v.phi, Math.min(1, dt * 4))
        userCam.theta = lerp(userCam.theta, v.theta, Math.min(1, dt * 4))
        userCam.tx = lerp(userCam.tx, v.tx, Math.min(1, dt * 4))
        userCam.ty = lerp(userCam.ty, v.ty, Math.min(1, dt * 4))
        userCam.fov = lerp(userCam.fov, v.fov, Math.min(1, dt * 4))
        target = userCam
      }

      const ease = firstFrame ? 1 : Math.min(1, dt * 3.4)
      camState.r = lerp(camState.r, target.r, ease)
      camState.phi = lerp(camState.phi, target.phi, ease)
      camState.theta = lerp(camState.theta, target.theta, ease)
      camState.tx = lerp(camState.tx, target.tx, ease)
      camState.ty = lerp(camState.ty, target.ty, ease)
      camState.fov = lerp(camState.fov, target.fov, ease)

      // 竖屏时把机位往后拉，保证整圈人进得来
      const fit = aspect < 1.2 ? Math.pow(1.2 / aspect, 0.86) : 1
      const r = camState.r * fit * (exploringNow ? zoom : 1) * (autoRotateRef.current ? 1 : 1)
      const phi = clamp(camState.phi + pitch, 0.16, 1.52)
      const theta = camState.theta + yaw + (autoRotateRef.current ? t * 0.06 : Math.sin(t * 0.16) * 0.012)

      tmpTarget.set(camState.tx / fit, camState.ty, 0)
      camera.position.set(
        tmpTarget.x + r * Math.sin(phi) * Math.sin(theta),
        tmpTarget.y + r * Math.cos(phi),
        tmpTarget.z + r * Math.sin(phi) * Math.cos(theta)
      )
      camera.lookAt(tmpTarget)

      const fov = camState.fov
      if (Math.abs(camera.fov - fov) > 0.01) {
        camera.fov = fov
        camera.updateProjectionMatrix()
      }

      /* 气候 */
      const baseClimate = climateFor(chapter, progress, climateRef.current)
      const climateNow = exploringNow ? climateRef.current : baseClimate

      for (const s of states) {
        const tg = targetFor(s.person, climateNow)
        s.cur.lift += (tg.lift - s.cur.lift) * k
        s.cur.tilt += (tg.tilt - s.cur.tilt) * k
        s.cur.squash += (tg.squash - s.cur.squash) * k
        s.cur.sat += (tg.sat - s.cur.sat) * k
        s.cur.ringScale += (tg.ringScale - s.cur.ringScale) * k
        s.cur.ringOp += (tg.ringOp - s.cur.ringOp) * k

        const isSel = selectedRef.current === s.person.id

        s.body.position.y = 0.32 + s.cur.lift
        s.head.position.y = 0.78 + s.cur.lift
        s.group.scale.set(isSel ? 1.28 : 1, s.cur.squash * (isSel ? 1.24 : 1), isSel ? 1.28 : 1)
        s.head.rotation.x = s.cur.tilt
        s.head.position.z = Math.sin(s.cur.tilt) * -0.06

        tmpColor.copy(s.baseColor).lerp(C_MUTE, 1 - s.cur.sat)
        s.matBody.color.copy(tmpColor)
        s.matHead.color.copy(tmpColor)

        if (isSel) {
          s.matBody.emissive.setHex(0x2a2519)
          s.matBody.emissiveIntensity = 0.06
          s.matHead.emissive.setHex(0x2a2519)
          s.matHead.emissiveIntensity = 0.06
        } else {
          s.matBody.emissiveIntensity = 0
          s.matHead.emissiveIntensity = 0
        }

        const beat = 1 + 0.18 * Math.sin(t * 2.1 + s.phase)
        s.ring.scale.setScalar(s.cur.ringScale * beat)
        s.matRing.opacity = s.cur.ringOp
        s.matRing.color.copy(tmpColor)

        const selTarget = isSel ? 0.9 : 0
        s.matSel.opacity += (selTarget - s.matSel.opacity) * Math.min(1, dt * 9)
        s.selRing.scale.setScalar(isSel ? 1 + 0.05 * Math.sin(t * 3.2) : 1)

        // 门槛刻度环
        const thOn = thresholdRef.current && exploringNow ? 0.42 : 0
        const thMat = s.thRing.material as THREE.MeshBasicMaterial
        thMat.opacity += (thOn - thMat.opacity) * Math.min(1, dt * 6)
      }

      // 螺旋线：第 03 章浮出
      const spiralOn = chapter >= 2 ? (chapter === 2 ? smooth(progress) : 1) : 0
      spiralMat.opacity += (spiralOn * 0.5 - spiralMat.opacity) * Math.min(1, dt * 2.6)

      renderer.render(scene, camera)

      /* 选中虚线 → 说明卡 */
      const svg = svgRef.current
      if (svg) {
        const line = svg.querySelector<SVGLineElement>('#sel-line')
        const dot = svg.querySelector<SVGCircleElement>('#sel-dot')
        const id = selectedRef.current
        if (line && dot) {
          if (id === null || chapter !== 1 || exploringNow) {
            line.setAttribute('opacity', '0')
            dot.setAttribute('opacity', '0')
          } else {
            const s = states.find((x) => x.person.id === id)
            if (s) {
              s.head.getWorldPosition(proj)
              proj.project(camera)
              const x = (proj.x * 0.5 + 0.5) * host.clientWidth
              const y = (-proj.y * 0.5 + 0.5) * host.clientHeight
              const card = document.querySelector<HTMLElement>('.inspect-card')
              let endX = host.clientWidth - 40
              let endY = y
              if (card) {
                const cr = card.getBoundingClientRect()
                const hr = host.getBoundingClientRect()
                // 卡被隐藏时 rect 全是 0，会让线飞到左上角
                if (cr.width > 0) {
                  endX = cr.left - hr.left - 8
                  endY = cr.top + 26 - hr.top
                }
              }
              line.setAttribute('x1', String(x))
              line.setAttribute('y1', String(y))
              line.setAttribute('x2', String(endX))
              line.setAttribute('y2', String(endY))
              line.setAttribute('opacity', '0.7')
              dot.setAttribute('cx', String(x))
              dot.setAttribute('cy', String(y))
              dot.setAttribute('opacity', '1')
            }
          }
        }

        /* 04 拆解：四个引出线 */
        const labelsOn = chapter === 3 ? smooth(clamp((progress - 0.05) / 0.25, 0, 1)) : 0
        const anchors: Record<string, THREE.Vector3 | null> = {
          'lbl-sense': null,
          'lbl-threshold': null,
          'lbl-climate': null,
          'lbl-spiral': null,
        }
        const pick = (pid: number) => states.find((s) => s.person.id === pid)
        const a1 = pick(ROSTER[0].id)
        const a2 = pick(ROSTER[7].id)
        const a3 = pick(ROSTER[13].id)
        if (a1) anchors['lbl-sense'] = a1.head.getWorldPosition(new THREE.Vector3())
        if (a2) anchors['lbl-threshold'] = a2.body.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.18, 0))
        if (a3) anchors['lbl-spiral'] = a3.head.getWorldPosition(new THREE.Vector3())
        anchors['lbl-climate'] = new THREE.Vector3(0, 0.04, 3.4)

        for (const L of LABELS) {
          const node = document.getElementById(L.id)
          const ln = svg.querySelector<SVGLineElement>(`#line-${L.id}`)
          const dt2 = svg.querySelector<SVGCircleElement>(`#dot-${L.id}`)
          const world = anchors[L.id]
          if (!node || !ln || !dt2 || !world) continue
          world.project(camera)
          const x = (world.x * 0.5 + 0.5) * host.clientWidth
          const y = (-world.y * 0.5 + 0.5) * host.clientHeight
          const lx = (L.x / 100) * host.clientWidth - 14
          const ly = (L.y / 100) * host.clientHeight
          ln.setAttribute('x1', String(x))
          ln.setAttribute('y1', String(y))
          ln.setAttribute('x2', String(lx))
          ln.setAttribute('y2', String(ly))
          ln.setAttribute('opacity', String(labelsOn))
          dt2.setAttribute('cx', String(x))
          dt2.setAttribute('cy', String(y))
          dt2.setAttribute('opacity', String(labelsOn))
          node.style.opacity = String(labelsOn)
          node.style.pointerEvents = labelsOn > 0.4 ? 'auto' : 'none'
        }
      }

      if (firstFrame) {
        firstFrame = false
        onReady()
      }
    }

    tick()

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      el.removeEventListener('pointerdown', onDown)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerup', onUp)
      el.removeEventListener('wheel', onWheel)
      scene.traverse((o) => {
        const m = o as THREE.Mesh
        if (m.geometry) m.geometry.dispose()
        const mat = m.material as THREE.Material | THREE.Material[] | undefined
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose())
        else if (mat) mat.dispose()
      })
      renderer.dispose()
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className={`stage${exploring ? ' is-exploring' : ''}${interactive ? ' is-interactive' : ''}`}>
      <div ref={hostRef} className="stage-host" />
      <svg ref={svgRef} className="stage-lines" aria-hidden="true">
        <line id="sel-line" x1="0" y1="0" x2="0" y2="0" stroke="#8a8172" strokeWidth="1" strokeDasharray="4 4" opacity="0" />
        <circle id="sel-dot" r="3.5" fill="#a8802c" opacity="0" />
        {LABELS.map((L) => (
          <g key={L.id}>
            <line id={`line-${L.id}`} x1="0" y1="0" x2="0" y2="0" stroke="#8a8172" strokeWidth="1" opacity="0" />
            <circle id={`dot-${L.id}`} cx="0" cy="0" r="3" fill="#a8802c" opacity="0" />
          </g>
        ))}
      </svg>
      <div className="stage-labels">
        {LABELS.map((L) => (
          <button
            key={L.id}
            id={L.id}
            className={activePart === L.id ? 'on' : ''}
            onClick={() => onPart(activePart === L.id ? null : L.id)}
            style={{ left: `${L.x}%`, top: `${L.y}%` }}
          >
            {LABEL_TEXT[L.id].title}
            <i>{LABEL_TEXT[L.id].sub}</i>
          </button>
        ))}
      </div>
    </div>
  )
}
