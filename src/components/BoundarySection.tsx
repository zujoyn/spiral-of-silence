const CARDS = [
  {
    en: 'Hard core',
    title: '推不动的那几个人',
    body:
      '诺依曼承认，总有人不吃这一套。他们不靠「我们是多数」来支撑自己，因此意见气候对他们几乎无效。上面场景里的三个中坚分子就是这种人——螺旋在他们身上推不动，但代价是他们长期处在被孤立的位置。',
  },
  {
    en: 'Anti-spiral',
    title: '网络上的反向螺旋',
    body:
      '这是对理论最常被提起的质疑：如果发言可以匿名，如果少数派能在网上迅速集结，「被孤立的恐惧」还成立吗？不少研究认为，在特定议题上会出现「反沉默螺旋」——少数派反而越说越大声。但更多时候，网络只是把恐惧换了一种计算方式。',
  },
  {
    en: 'Double spiral',
    title: '中国语境下的双螺旋',
    body:
      '国内有学者提出「沉默的双螺旋」：官方舆论场和民间舆论场各自形成一套意见气候，同一个人在两个场里做的判断可以完全相反。这让「沉默」不再是单向收缩，而是在两个场之间来回摆动。',
  },
]

export default function BoundarySection() {
  return (
    <section id="limit">
      <div className="wrap">
        <div className="sec-head">
          <span className="num">05 / 边界</span>
          <h2>这套模型推不到的地方</h2>
        </div>
        <p className="sec-sub">
          沉默的螺旋被引用得太多，也被简化得太多。它有三个明确的边界，讲的时候最好一起讲。
        </p>

        <div className="boundary">
          {CARDS.map((c) => (
            <article className="bcard" key={c.en}>
              <span className="en2">{c.en}</span>
              <h3>{c.title}</h3>
              <p>{c.body}</p>
            </article>
          ))}
        </div>

        <p className="lede" style={{ marginTop: 30 }}>
          <strong>这一页是教学简化模型。</strong>
          真实舆论里的意见分布、媒体曝光、群体关系要复杂得多。上面那个可以点的场景，
          只保留了诺依曼模型里最核心的一条因果链：感知气候 → 判断风险 → 决定说或不说 → 改变气候。
        </p>
      </div>
    </section>
  )
}
