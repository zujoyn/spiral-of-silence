import { useState } from 'react'

type Vote = 'A' | 'B' | null
type After = 'argue' | 'soften' | 'silent' | null

const AFTER_TEXT: Record<Exclude<After, null>, string> = {
  argue:
    '你说出来了。代价不是被开除，是接下来一周里，你在群里发每条消息前都要先想一遍措辞。诺依曼说的「孤立」不是一次性的惩罚，是这种持续的、轻微的紧张。',
  soften:
    '你把「这是侵占」改成了「可能有点累」。意思没变，音量变了。这就是螺旋落在一个具体的人身上的样子——不是观点消失了，是表达被调低了。',
  silent:
    '你什么都没说。第二天话题就换了。这个意见从来没有进入过公共讨论，但它确实真实地存在过——只是没人听见。',
}

export default function StanceSection() {
  const [vote, setVote] = useState<Vote>(null)
  const [after, setAfter] = useState<After>(null)

  const reset = () => {
    setVote(null)
    setAfter(null)
  }

  return (
    <section id="try">
      <div className="wrap">
        <div className="sec-head">
          <span className="num">04 / 你</span>
          <h2>换你站在圈里</h2>
        </div>
        <p className="sec-sub">
          前面那些小人不是别人。现在轮到你自己做一次判断——然后我们再告诉你，周围有多少人跟你想的一样。
        </p>

        <div className="stance">
          <div className="stance-left">
            <h3>议题：公司要求员工周末必须回复工作消息</h3>
            <div className="vote">
              <button
                className={vote === 'A' ? 'on' : ''}
                onClick={() => {
                  setVote('A')
                  setAfter(null)
                }}
              >
                <span>合理。这个行业本来就这样。</span>
                <span className="mark">{vote === 'A' ? '● 已选' : 'A'}</span>
              </button>
              <button
                className={vote === 'B' ? 'on' : ''}
                onClick={() => {
                  setVote('B')
                  setAfter(null)
                }}
              >
                <span>不合理。这是把休息时间也算进了工时。</span>
                <span className="mark">{vote === 'B' ? '● 已选' : 'B'}</span>
              </button>
            </div>

            {vote && (
              <p className="reveal" style={{ marginTop: 22 }}>
                你的选择已记录。现在看右边——这是你所在部门里，大家<strong>公开表达出来</strong>的意见分布。
              </p>
            )}

            {vote && (
              <div className="reset-wrap">
                <button
                  onClick={reset}
                  style={{
                    background: 'none',
                    border: '1px solid var(--line)',
                    color: 'var(--ink-3)',
                    padding: '6px 12px',
                    fontSize: 12,
                    borderRadius: 2,
                    cursor: 'pointer',
                    fontFamily: 'var(--sans)',
                  }}
                >
                  重来一次
                </button>
              </div>
            )}
          </div>

          <div className="stance-right">
            <h3>部门里公开表达出来的意见</h3>

            <div className="climate">
              <div className="row">
                <span className="lab">合理</span>
                <div className="trk">
                  <div className="fil" style={{ width: vote ? '71%' : '0%', background: 'var(--a)' }} />
                </div>
                <span className="lab" style={{ width: 40, textAlign: 'right' }}>
                  {vote ? '71%' : '—'}
                </span>
              </div>
              <div className="row">
                <span className="lab">不合理</span>
                <div className="trk">
                  <div className="fil" style={{ width: vote ? '29%' : '0%', background: 'var(--b)' }} />
                </div>
                <span className="lab" style={{ width: 40, textAlign: 'right' }}>
                  {vote ? '29%' : '—'}
                </span>
              </div>
            </div>

            {!vote && (
              <p className="reveal" style={{ borderTop: 'none', paddingTop: 0 }}>
                先选一个立场，这里才会亮起来。
              </p>
            )}

            {vote && (
              <>
                <p className="reveal" style={{ marginTop: 22 }}>
                  你是那 <b>{vote === 'A' ? '71%' : '29%'}</b> 里的一员。
                  {vote === 'B'
                    ? '下一次开会，你会怎么说？'
                    : '你的立场和大多数人的公开表达一致——所以接下来这个问题对你不算难。'}
                </p>

                <h3 style={{ marginTop: 24, fontSize: 13, color: 'var(--ink-3)', fontWeight: 500 }}>
                  你接下来的动作
                </h3>
                <div className="vote">
                  <button className={after === 'argue' ? 'on' : ''} onClick={() => setAfter('argue')}>
                    <span>把话说透，哪怕场面难看</span>
                    <span className="mark">坚持</span>
                  </button>
                  <button className={after === 'soften' ? 'on' : ''} onClick={() => setAfter('soften')}>
                    <span>说，但把语气放软一点</span>
                    <span className="mark">折中</span>
                  </button>
                  <button className={after === 'silent' ? 'on' : ''} onClick={() => setAfter('silent')}>
                    <span>算了，不说了</span>
                    <span className="mark">沉默</span>
                  </button>
                </div>
              </>
            )}

            {after && <p className="reveal">{AFTER_TEXT[after]}</p>}
          </div>
        </div>
      </div>
    </section>
  )
}
