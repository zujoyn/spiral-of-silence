import { useState } from 'react'

export default function VideoSection() {
  const [failed, setFailed] = useState(false)

  return (
    <section className="video-band" id="film">
      <div className="video-inner">
        <div className="video-copy">
          <span className="eyebrow">00'41" · 短片</span>
          <h2>四十秒看完<br />一个螺旋</h2>
          <p>
            如果不想读字，就看这一段。它把上面那个现场压缩成四幕：
            势均力敌、有人先闭嘴、多数变得更响、少数消失。
          </p>
          <p style={{ color: '#7d7464', fontSize: 12 }}>
            建议全屏观看 · 无声也可读
          </p>
        </div>

        <div className="video-frame">
          {failed ? (
            <div className="video-fallback">
              视频文件还没有生成好（<code>public/video/spiral.mp4</code>）。
              <br />
              生成后会出现在这里，页面其他部分不受影响。
            </div>
          ) : (
            <video
              controls
              playsInline
              preload="metadata"
              poster="./video/poster.jpg"
              onError={() => setFailed(true)}
            >
              <source src="./video/spiral.mp4" type="video/mp4" />
            </video>
          )}
        </div>
      </div>
    </section>
  )
}
