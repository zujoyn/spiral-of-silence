# 沉默的螺旋 · 可交互知识页面

融合新闻学 · 作业 3 · Vibe coding 一个传播学知识讲解的可交互页面

**线上地址：https://zujoyn.github.io/spiral-of-silence/**

---

## 一句话说明

用二十个可以点开的人，把诺依曼「沉默的螺旋」的四条因果链跑一遍：
**感知意见气候 → 判断被孤立的风险 → 决定说还是不说 → 反过来改变气候**。

不是把理论念一遍，是让你亲手拖一次滑块。

---

## 结构：八幕，一条滚动时间轴

页面不是「一节一节翻」，而是一个固定的三维舞台 + 一层随滚动推拉的镜头。
滚轮往下的过程里，相机在二十个人围成的圆环外面走一圈，文字从纸面上浮出来、再沉下去。

| 幕 | 内容 | 能动手的地方 |
|---|---|---|
| 01 初见 | 二十个人，十比十，围着一块没有答案的牌子 | — |
| 02 气候 | 拖滑块改「意见气候」 | **拖滑块 / 点任意一个人**，看他心里那笔账 |
| 03 收紧 | 93% 之后，人数一个没少，声音没了 | 场景自动收紧 |
| 04 拆解 | 四个零件：准统计官能、开口门槛、意见气候、螺旋 | **点构件标签**看解释 |
| 05 短片 | 41 秒，四幕讲完一圈螺旋 | 视频播放 |
| 06 声量 | 两条声量曲线，人数恒定 10 : 10 | **拖时间轴**看某一周 |
| 07 轮到你 | 换你表态，再告诉你办公室里公开说出来的是什么 | **两步选择 + 反馈** |
| 08 边界 | 中坚分子、反沉默螺旋、沉默的双螺旋 | — |

外加一个 **自由观场**：全屏接管视角，四个机位（全貌 / 俯视 / 平视 / 近看）、
气候滑杆、门槛刻度开关、自动旋转、逐人查看，Esc 退出。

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

> 3D 场景需要 WebGL。Chrome / Edge / Safari 15+ 都可以，不需要任何后端服务。

---

## 核心模型（可以照着讲）

每个个体只有两个参数：

- **立场**：支持 / 反对（固定 10 : 10，全程不变）
- **开口门槛**：他需要判断「本方至少占多少」才敢说话（0.38 – 0.56，固定种子生成）

当「他感知到的本方占比」高于门槛 → 开口；低于 → 沉默。

于是：

- 气候 50% 时，两边各有大半的人敢说；
- 气候推到 93% 时，反对方几乎全哑，只剩两个中坚分子还在开口；
- 三个「中坚分子」不受气候影响，永远开口 —— 诺依曼承认这种人存在，螺旋在他们身上推不动。

页面里所有数字都是**程序按固定种子算出来的**，不是随便画的。

---

## 文件

```
src/
├── App.tsx                     滚动时间轴、章节切换、状态
├── live.ts                     章节表 + 每幕机位 + 气候曲线
├── styles.css                  全部样式（暖纸 / 墨色 / 赭红 / 靛蓝 / 金）
├── scene/
│   ├── roster.ts               二十个人的立场、门槛、发声判定
│   └── Stage.tsx               常驻 3D 舞台：镜头、人群、点选、构件标签
└── components/
    ├── Shell.tsx               顶栏、章节点导航、章节号、加载动画
    ├── Chapters.tsx            八幕的文字层
    └── Explorer.tsx            自由观场
public/video/spiral.mp4         41 秒短片（Hyperframes 生成）
```

---

## 技术说明

- **React + TypeScript + Vite**：页面状态用 React 管（滑块值、选中的人、当前幕）。
- **Three.js**：一个常驻的全屏 canvas，`position: fixed` 铺满视口。
  滚动只改一个数字（`scrollT`），相机位置由它插值出来——所以往回滚，画面会原样倒回去。
  渲染循环用 `requestAnimationFrame`，场景对象用 `ref` 持有，不触发 React 重渲染。
- **文字层**：`position: fixed` 的八块面板，按 `scrollT` 交叉淡入淡出；
  文字压在场景上时，用一层纸色径向渐变垫底（不是加卡片），保持"从纸上浮出"的观感。
- **SVG 覆盖层**：把三维坐标投影到屏幕，画选中虚线、四条构件引出线（对应课程案例 3 的「部件点选 + 外部虚线标注」）。
- **视频**：用 Hyperframes（HTML + GSAP 时间轴）生成，40.6 秒，1920×1080。
  源工程在 `../spiral-video/spiral/`。

---

## 参考

1. Noelle-Neumann, E. (1974). The Spiral of Silence: A Theory of Public Opinion. *Journal of Communication*, 24(2), 43–51.
2. Noelle-Neumann, E. (1984). *The Spiral of Silence: Public Opinion — Our Social Skin*. Chicago: University of Chicago Press.
3. 刘海龙.《大众传播理论：范式与流派》. 北京：中国人民大学出版社，2008.
4. 关于「沉默的双螺旋」，参见高宪春的相关研究。

---

## 这是一套模型，不是仿真

页面只保留了一条因果链，把媒体曝光、群体关系、议题卷入度这些变量都拿掉了。
二十个人的立场和门槛由固定种子生成，人物是程序搭的抽象几何体——
真实舆论要复杂得多。但这一条因果链，值得亲手拖一遍。

---

## 改动后如何更新线上

```bash
npm run build
rm -rf dist/.git && cd dist && git init -q && git checkout -q -b gh-pages \
  && touch .nojekyll && git add -A \
  && git -c user.name=zujoyn -c user.email=329360244+zujoyn@users.noreply.github.com commit -qm "deploy" \
  && git push -f https://github.com/zujoyn/spiral-of-silence.git gh-pages
```

源码在 `main` 分支，上一版（纸本长文档式）留在 `v1-paper-document` 分支，线上产物在 `gh-pages` 分支。
