import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { ROSTER, voiceStrength, type Person } from './roster'

type Props = {
  climate: number
  selectedId: number | null
  onSelect: (id: number | null) => void
  stageRef: React.RefObject<HTMLDivElement>
  overlayRef: React.RefObject<SVGSVGElement>
  shellRef: React.RefObject<HTMLDivElement>
}

const C_A = new THREE.Color('#c1502f')
const C_B = new THREE.Color('#2f6a8a')
const C_MUTE = new THREE.Color('#aeaba2')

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
  baseColor: THREE.Color
  phase: number
  cur: { lift: number; tilt: number; squash: number; sat: number; ringScale: number; ringOp: number }
}

function targetFor(p: Person, climate: number) {
  const raw = voiceStrength(p, climate)
  // 开方放大：让「刚敢开口」和「完全闭嘴」在视觉上拉得开一些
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
  ctx.strokeStyle = '#cfc6b4'
  ctx.lineWidth = 5
  ctx.strokeRect(4, 4, w - 8, h - 8)
  ctx.fillStyle = '#a8802c'
  ctx.font = '500 24px "SFMono-Regular", Consolas, monospace'
  ctx.textAlign = 'center'
  ctx.fillText('争 议 议 题', w / 2, 62)
  ctx.fillStyle = '#2b2721'
  ctx.font = '600 58px "Songti SC", "SimSun", serif'
  ctx.fillText('校园电动车禁令', w / 2, 158)
  ctx.fillText('支持，还是反对？', w / 2, 232)
  ctx.fillStyle = '#8c8474'
  ctx.font = '400 22px "PingFang SC", "Microsoft YaHei", sans-serif'
  ctx.fillText('—— 一个没有标准答案的问题 ——', w / 2, 296)

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

export default function CrowdScene({ climate, selectedId, onSelect, stageRef, overlayRef, shellRef }: Props) {
  const hostRef = useRef<HTMLDivElement>(null)
  const climateRef = useRef(climate)
  const selectedRef = useRef(selectedId)
  const onSelectRef = useRef(onSelect)

  climateRef.current = climate
  selectedRef.current = selectedId
  onSelectRef.current = onSelect

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 200)
    camera.position.set(0, 12.2, 13.2)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.toneMapping = THREE.NoToneMapping
    renderer.outputColorSpace = THREE.SRGBColorSpace
    host.appendChild(renderer.domElement)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.target.set(0, 0.2, 0)
    controls.enablePan = false
    controls.enableDamping = true
    controls.dampingFactor = 0.06
    controls.minDistance = 11
    controls.maxDistance = 26
    controls.minPolarAngle = 0.42
    controls.maxPolarAngle = 1.2
    controls.rotateSpeed = 0.55
    controls.update()

    /* ---------------- 光 ---------------- */
    scene.add(new THREE.HemisphereLight(0xffffff, 0xe6e2da, 1.25))

    const key = new THREE.DirectionalLight(0xfffaf2, 1.45)
    key.position.set(6, 11, 7)
    key.castShadow = true
    key.shadow.mapSize.set(2048, 2048)
    key.shadow.camera.left = -8
    key.shadow.camera.right = 8
    key.shadow.camera.top = 8
    key.shadow.camera.bottom = -8
    key.shadow.camera.near = 1
    key.shadow.camera.far = 32
    key.shadow.bias = -0.0006
    key.shadow.radius = 3
    scene.add(key)

    const fill = new THREE.DirectionalLight(0xe8f0f6, 0.45)
    fill.position.set(-7, 5, -6)
    scene.add(fill)

    /* ---------------- 地台 ---------------- */
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(6.15, 96),
      new THREE.MeshStandardMaterial({ color: 0xfaf8f3, roughness: 0.98, metalness: 0 })
    )
    ground.rotation.x = -Math.PI / 2
    ground.receiveShadow = true
    scene.add(ground)

    const rim = new THREE.Mesh(
      new THREE.RingGeometry(6.06, 6.15, 128),
      new THREE.MeshBasicMaterial({ color: 0xdcd4c4, side: THREE.DoubleSide })
    )
    rim.rotation.x = -Math.PI / 2
    rim.position.y = 0.002
    scene.add(rim)

    // 同心圈，暗示「螺旋」的层次
    for (const r of [2.15, 3.9]) {
      const c = new THREE.Mesh(
        new THREE.RingGeometry(r, r + 0.011, 128),
        new THREE.MeshBasicMaterial({ color: 0xe5ddd0, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
      )
      c.rotation.x = -Math.PI / 2
      c.position.y = 0.003
      scene.add(c)
    }

    /* ---------------- 中心的议题碑 ---------------- */
    const podium = new THREE.Mesh(
      new THREE.CylinderGeometry(0.74, 0.8, 0.11, 48),
      new THREE.MeshStandardMaterial({ color: 0xf1ebdf, roughness: 0.94 })
    )
    podium.position.y = 0.055
    podium.castShadow = true
    podium.receiveShadow = true
    scene.add(podium)

    const board = new THREE.Mesh(
      new THREE.PlaneGeometry(1.94, 1.03),
      new THREE.MeshStandardMaterial({ map: makeQuestionTexture(), roughness: 0.96 })
    )
    board.position.set(0, 0.63, 0)
    board.rotation.x = -0.35
    scene.add(board)

    // 碑后的细柱，给画面一个纵向锚点
    for (const sx of [-0.86, 0.86]) {
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.022, 1.18, 8),
        new THREE.MeshStandardMaterial({ color: 0xcfc5b2, roughness: 0.9 })
      )
      post.position.set(sx, 0.59, -0.03)
      post.castShadow = true
      scene.add(post)
    }

    /* ---------------- 人群 ---------------- */
    const bodyGeo = new THREE.CylinderGeometry(0.145, 0.275, 0.64, 16, 1)
    const headGeo = new THREE.SphereGeometry(0.175, 20, 14)
    const ringGeo = new THREE.RingGeometry(0.3, 0.345, 40)
    // 不可见的碰撞体：比人宽一圈，鼠标不用瞄准
    const hitGeo = new THREE.CylinderGeometry(0.44, 0.5, 1.2, 10)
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

      // 选中标记：一圈金色实线环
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

      const radius = 4.0 + p.radiusJitter * 0.8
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
        baseColor,
        phase: (p.id * 1.37) % (Math.PI * 2),
        cur: { lift: 0, tilt: 0.3, squash: 0.9, sat: 0, ringScale: 0.9, ringOp: 0 },
      }
    })

    /* ---------------- 尺寸 ---------------- */
    const resize = () => {
      const w = host.clientWidth
      const h = host.clientHeight
      if (!w || !h) return
      const aspect = w / h
      renderer.setSize(w, h)
      camera.aspect = aspect
      // 竖屏时水平视野变窄，按宽高比放大 fov，保证整圈人都进得来
      const needV = (2 * Math.atan(0.36 / aspect) * 180) / Math.PI
      camera.fov = Math.max(40, Math.min(56, needV))
      camera.updateProjectionMatrix()
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(host)

    /* ---------------- 交互：点选 ---------------- */
    const raycaster = new THREE.Raycaster()
    const ndc = new THREE.Vector2()
    let downX = 0
    let downY = 0

    const onDown = (e: PointerEvent) => {
      downX = e.clientX
      downY = e.clientY
    }
    const onUp = (e: PointerEvent) => {
      if (Math.abs(e.clientX - downX) > 6 || Math.abs(e.clientY - downY) > 6) return
      const r = renderer.domElement.getBoundingClientRect()
      ndc.x = ((e.clientX - r.left) / r.width) * 2 - 1
      ndc.y = -((e.clientY - r.top) / r.height) * 2 + 1
      raycaster.setFromCamera(ndc, camera)
      const targets = states.map((s) => s.hit)
      const hit = raycaster.intersectObjects(targets, false)[0]
      if (!hit) {
        onSelectRef.current(null)
        return
      }
      const pid = hit.object.userData.pid as number | undefined
      if (typeof pid === 'number') onSelectRef.current(pid)
    }
    renderer.domElement.addEventListener('pointerdown', onDown)
    renderer.domElement.addEventListener('pointerup', onUp)

    /* ---------------- 投影到屏幕，画虚线 ---------------- */
    const proj = new THREE.Vector3()
    const line = () => overlayRef.current?.querySelector<SVGLineElement>('#sel-line') ?? null
    const dot = () => overlayRef.current?.querySelector<SVGCircleElement>('#sel-dot') ?? null

    const updateAnchor = () => {
      const l = line()
      const d = dot()
      if (!l || !d) return
      const id = selectedRef.current
      if (id === null) {
        l.setAttribute('opacity', '0')
        d.setAttribute('opacity', '0')
        return
      }
      const s = states.find((x) => x.person.id === id)
      const stage = stageRef.current
      const shell = shellRef.current
      if (!s || !stage || !shell) return

      const sr = stage.getBoundingClientRect()
      const vr = renderer.domElement.getBoundingClientRect()

      s.head.getWorldPosition(proj)
      proj.project(camera)
      const x = (proj.x * 0.5 + 0.5) * vr.width + (vr.left - sr.left)
      const y = (-proj.y * 0.5 + 0.5) * vr.height + (vr.top - sr.top)

      // 终点落到说明卡的上沿，线才有「这个人在说这张卡」的意思
      const card = document.querySelector<HTMLElement>('.inspect-card')
      let endX: number
      let endY: number
      if (card) {
        const cardRect = card.getBoundingClientRect()
        endX = cardRect.left - sr.left - 6
        endY = cardRect.top + 24 - sr.top
      } else {
        endX = vr.right - sr.left - 8
        endY = y
      }

      l.setAttribute('x1', String(x))
      l.setAttribute('y1', String(y))
      l.setAttribute('x2', String(endX))
      l.setAttribute('y2', String(endY))
      l.setAttribute('opacity', '0.75')
      d.setAttribute('cx', String(x))
      d.setAttribute('cy', String(y))
      d.setAttribute('opacity', '1')
    }

    /* ---------------- 主循环 ---------------- */
    const clock = new THREE.Clock()
    let raf = 0
    const tmpColor = new THREE.Color()

    const tick = () => {
      raf = requestAnimationFrame(tick)
      const dt = Math.min(clock.getDelta(), 0.05)
      const t = clock.elapsedTime
      const k = Math.min(1, dt * 5.5)
      const climateNow = climateRef.current

      for (const s of states) {
        const tg = targetFor(s.person, climateNow)
        s.cur.lift += (tg.lift - s.cur.lift) * k
        s.cur.tilt += (tg.tilt - s.cur.tilt) * k
        s.cur.squash += (tg.squash - s.cur.squash) * k
        s.cur.sat += (tg.sat - s.cur.sat) * k
        s.cur.ringScale += (tg.ringScale - s.cur.ringScale) * k
        s.cur.ringOp += (tg.ringOp - s.cur.ringOp) * k

        const isSel = selectedRef.current === s.person.id

        // 下沉只作用于身体和头，地面上的环必须留在原地，
        // 否则沉默的人一缩，脚下的标记就埋进地里了
        s.body.position.y = 0.32 + s.cur.lift
        s.head.position.y = 0.78 + s.cur.lift
        s.group.scale.set(isSel ? 1.32 : 1, s.cur.squash * (isSel ? 1.28 : 1), isSel ? 1.32 : 1)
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

        // 脚下的声音环：开口的人，一圈一圈往外推
        const beat = 1 + 0.18 * Math.sin(t * 2.1 + s.phase)
        s.ring.scale.setScalar(s.cur.ringScale * beat)
        s.matRing.opacity = s.cur.ringOp
        s.matRing.color.copy(tmpColor)

        // 选中环
        const selTarget = isSel ? 0.9 : 0
        s.matSel.opacity += (selTarget - s.matSel.opacity) * Math.min(1, dt * 9)
        s.selRing.scale.setScalar(isSel ? 1 + 0.05 * Math.sin(t * 3.2) : 1)
      }

      // 选中的人，让相机微微跟随一点点（不抢控制权）
      controls.update()
      renderer.render(scene, camera)
      updateAnchor()
    }

    tick()

    /* ---------------- 清理 ---------------- */
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      renderer.domElement.removeEventListener('pointerdown', onDown)
      renderer.domElement.removeEventListener('pointerup', onUp)
      controls.dispose()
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

  return <div ref={hostRef} style={{ position: 'absolute', inset: 0 }} />
}
