import SpiralMark from './components/SpiralMark'
import StageSection from './components/StageSection'
import PartsSection from './components/PartsSection'
import VideoSection from './components/VideoSection'
import SpiralChart from './components/SpiralChart'
import StanceSection from './components/StanceSection'
import BoundarySection from './components/BoundarySection'

function Hero() {
  return (
    <header className="hero">
      <div className="wrap">
        <div className="hero-grid">
          <div>
            <div className="eyebrow">传播学 · 舆论学 · 1974</div>
            <h1>
              沉默的
              <br />
              螺旋
            </h1>
            <span className="en">The Spiral of Silence</span>

            <p className="q">
              你明明不同意，
              <br />
              为什么最后没有开口？
            </p>

            <div className="meta">
              <div>
                <b>伊丽莎白·诺埃尔-诺依曼</b>
                提出者
              </div>
              <div>
                <b>1974</b>
                论文发表
              </div>
              <div>
                <b>20 人</b>
                可交互模型
              </div>
            </div>
          </div>

          <figure className="hero-figure">
            <SpiralMark />
            <figcaption>
              外层的人还在说话，越往里越安静。螺旋不是因为谁被禁止发言，
              而是因为每一圈的人都比外圈多了一点点「说了也没用」的判断。
            </figcaption>
          </figure>
        </div>
      </div>
      <div className="scroll-hint">向下 · 走进现场</div>
    </header>
  )
}

function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="foot-grid">
          <div>
            <h4>References</h4>
            <ol>
              <li>
                Noelle-Neumann, E. (1974). The Spiral of Silence: A Theory of Public Opinion.{' '}
                <i>Journal of Communication</i>, 24(2), 43–51.
              </li>
              <li>
                Noelle-Neumann, E. (1984). <i>The Spiral of Silence: Public Opinion — Our Social Skin</i>.
                Chicago: University of Chicago Press.
              </li>
              <li>刘海龙.《大众传播理论：范式与流派》. 北京：中国人民大学出版社，2008.</li>
              <li>关于「沉默的双螺旋」的讨论，参见高宪春的相关研究。</li>
            </ol>
          </div>
          <div>
            <h4>About</h4>
            <ul style={{ listStyle: 'none', paddingLeft: 0 }}>
              <li>融合新闻学 · 作业 3 · Vibe coding 交互式页面</li>
              <li>技术栈：React + TypeScript + Vite + Three.js</li>
              <li>3D 场景为教学示意，人物为程序生成的抽象模型</li>
              <li>短片由 Hyperframes 生成，随页面一同交付</li>
            </ul>
          </div>
        </div>

        <div className="foot-note">
          页面里的二十个人、他们的立场和门槛，都是程序按固定种子生成的，不是你也不是我。
          模型只保留了一条因果链：感知气候 → 判断风险 → 决定说或不说 → 改变气候。
          真实舆论远比这复杂，但这一条，值得亲手拖一遍。
        </div>
      </div>
    </footer>
  )
}

export default function App() {
  return (
    <>
      <Hero />
      <StageSection />
      <PartsSection />
      <VideoSection />
      <SpiralChart />
      <StanceSection />
      <BoundarySection />
      <Footer />
    </>
  )
}
