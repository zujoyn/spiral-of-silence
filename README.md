# 沉默的螺旋 · 可交互知识页面

融合新闻学 · 作业 3 · Vibe coding 一个传播学知识讲解的可交互页面

**线上地址：https://zujoyn.github.io/spiral-of-silence/**

---

## 一句话说明

用二十个可以点开的人，把诺依曼「沉默的螺旋」的四条因果链跑一遍：
**感知意见气候 → 判断被孤立的风险 → 决定说还是不说 → 反过来改变气候**。

不是把理论念一遍，是让你亲手拖一次滑块。

---

## 启动

```bash
npm install
npm run dev
```

打开终端打印的地址（默认 http://127.0.0.1:5178/）。

构建生产版本：

```bash
npm run build      # 产物在 dist/
npm run preview    # 本地预览 dist/
```

> 页面里的 3D 场景需要 WebGL。Chrome / Edge / Safari 15+ 都可以，不需要任何后端服务。

---

## 页面结构

| 段落 | 内容 | 交互 |
|---|---|---|
| 首屏 | 提问：你明明不同意，为什么没开口 | 螺旋示意图 |
| 01 模型 | 二十个人围着一块议题牌 | **拖滑块改意见气候 / 点人看他的判断 / 播放螺旋** |
| 02 拆解 | 准统计官能、被孤立的恐惧、意见气候、螺旋 | 静态图解 |
| 短片 | 41 秒，四幕讲完一个螺旋 | 视频播放 |
| 03 时间 | 两条声量曲线，人数恒定 10:10 | **拖时间轴看某一周** |
| 04 你 | 换你表态，再告诉你周围人怎么想 | **两步选择 + 反馈** |
| 05 边界 | 中坚分子、反沉默螺旋、沉默的双螺旋 | — |

---

## 核心模型（可以照着讲）

每个个体只有两个参数：

- **立场**：支持 / 反对（固定 10 : 10，全程不变）
- **开口门槛**：他需要判断「本方至少占多少」才敢说话（0.44 – 0.66，固定种子生成）

当「他感知到的本方占比」高于门槛 → 开口；低于 → 沉默。

于是：

- 气候 50% 时，两边都只有一部分人敢说；
- 气候推到 87% 时，反对方几乎全哑，支持方全开；
- 三个「中坚分子」不受气候影响，永远开口 —— 诺依曼承认这种人存在，螺旋在他们身上推不动。

页面里所有数字都是**程序按固定种子算出来的**，不是随便画的。

---

## 文件

```
src/
├── App.tsx                     页面组装（首屏 + 页脚）
├── styles.css                  全部样式（暖白纸底 / 深灰轮廓 / 三色功能色）
├── scene/
│   ├── roster.ts               二十个人的立场、门槛、发声判定
│   └── CrowdScene.tsx          Three.js 场景：地台、议题碑、人群、点选
└── components/
    ├── SpiralMark.tsx          首屏螺旋示意（SVG）
    ├── StageSection.tsx        交互主体 + 右侧控制面板
    ├── PartsSection.tsx        四个零件
    ├── VideoSection.tsx        短片
    ├── SpiralChart.tsx         声量曲线
    ├── StanceSection.tsx       换你表态
    └── BoundarySection.tsx     理论边界
public/video/spiral.mp4         41 秒短片（Hyperframes 生成）
```

---

## 技术说明

- **React + TypeScript + Vite**：页面状态用 React 管（滑块值、选中的人）。
- **Three.js**：只负责 3D 场景。渲染循环用 `requestAnimationFrame`，场景对象用 `ref` 持有，
  避免每帧触发 React 重渲染。
- **SVG 覆盖层**：把选中人物的三维坐标投影到屏幕，画一条虚线连到右侧说明卡
  （和课程案例 3 的「部件点选 + 外部虚线标注」是同一套做法）。
- **视频**：用 Hyperframes（HTML + GSAP 时间轴）生成，40.6 秒，1920×1080。
  源工程在 `../spiral-video/spiral/`。

---

## 参考

1. Noelle-Neumann, E. (1974). The Spiral of Silence: A Theory of Public Opinion. *Journal of Communication*, 24(2), 43–51.
2. Noelle-Neumann, E. (1984). *The Spiral of Silence: Public Opinion — Our Social Skin*. Chicago: University of Chicago Press.
3. 刘海龙.《大众传播理论：范式与流派》. 北京：中国人民大学出版社，2008.
4. 关于「沉默的双螺旋」，参见高宪春的相关研究。

---

## 需要说明的简化

页面是一个**教学模型**，不是对真实舆论的仿真。它只保留了一条因果链，
把媒体曝光、群体关系、议题卷入度等变量都拿掉了。真实世界要复杂得多——
但这一条因果链，值得亲手拖一遍。

---

## 改动后如何更新线上

```bash
npm run build
cd dist && git add -A && git commit -m "update" && git push -f origin gh-pages
```

源码在 `main` 分支，线上产物在 `gh-pages` 分支。
