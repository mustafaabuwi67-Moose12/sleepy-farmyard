'use client'

import { useEffect, useRef, useState } from 'react'

export default function Home() {
  const starfieldRef = useRef<HTMLCanvasElement>(null)
  const rainCanvasRef = useRef<HTMLCanvasElement>(null)
  const rainGoalRef = useRef(0)
  const [modalVisible, setModalVisible] = useState(false)
  const [modalSubmitted, setModalSubmitted] = useState(false)

  useEffect(() => {
    if (!localStorage.getItem('lullaby-popup-seen')) {
      const t = setTimeout(() => setModalVisible(true), 3000)
      return () => clearTimeout(t)
    }
  }, [])

  const closeModal = () => {
    setModalVisible(false)
    localStorage.setItem('lullaby-popup-seen', '1')
  }

  const handleModalSubmit = () => {
    setModalSubmitted(true)
    localStorage.setItem('lullaby-popup-seen', '1')
    setTimeout(() => setModalVisible(false), 2000)
  }

  useEffect(() => {
    const canvas = starfieldRef.current!
    const ctx = canvas.getContext('2d')!
    const rc = rainCanvasRef.current!
    const rctx = rc.getContext('2d')!

    // — Starfield —
    interface Star { x: number; y: number; r: number; speed: number; off: number }
    let stars: Star[] = []

    function resizeCanvas() {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resizeCanvas()

    function initStars() {
      stars = []
      const n = Math.floor((canvas.width * canvas.height) / 3800)
      for (let i = 0; i < n; i++) {
        stars.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height * 0.72,
          r: Math.random() * 1.4 + 0.3,
          speed: Math.random() * 0.007 + 0.003,
          off: Math.random() * Math.PI * 2,
        })
      }
    }
    initStars()

    let starAnimId: number
    const animStars = (t: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      stars.forEach(s => {
        const a = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * s.speed + s.off))
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255,255,255,${a})`
        ctx.fill()
      })
      starAnimId = requestAnimationFrame(animStars)
    }
    starAnimId = requestAnimationFrame(animStars)

    // — Rain —
    interface Drop { x: number; y: number; len: number; spd: number; a: number }
    const drops: Drop[] = []
    let rainLevel = 0

    function resizeRain() {
      rc.width = window.innerWidth
      rc.height = window.innerHeight
    }
    resizeRain()

    for (let i = 0; i < 220; i++) {
      drops.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        len: Math.random() * 16 + 8,
        spd: Math.random() * 9 + 5,
        a: Math.random() * 0.35 + 0.1,
      })
    }

    let rainAnimId: number
    const drawRain = () => {
      rctx.clearRect(0, 0, rc.width, rc.height)
      if (rainLevel > 0.01) {
        drops.forEach(d => {
          rctx.beginPath()
          rctx.moveTo(d.x, d.y)
          rctx.lineTo(d.x - 1, d.y + d.len)
          rctx.strokeStyle = `rgba(174,214,241,${d.a * rainLevel})`
          rctx.lineWidth = 0.7
          rctx.stroke()
          d.y += d.spd
          d.x -= 0.4
          if (d.y > rc.height) { d.y = -20; d.x = Math.random() * rc.width }
        })
      }
      rainLevel += (rainGoalRef.current - rainLevel) * 0.035
      rc.style.opacity = String(rainLevel)
      rainAnimId = requestAnimationFrame(drawRain)
    }
    rainAnimId = requestAnimationFrame(drawRain)

    // — Resize handler —
    const handleResize = () => {
      resizeCanvas()
      initStars()
      resizeRain()
    }
    window.addEventListener('resize', handleResize)

    return () => {
      cancelAnimationFrame(starAnimId)
      cancelAnimationFrame(rainAnimId)
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  const handleSoundCardClick = (name: string) => {
    if (name.includes('Farm')) {
      alert("Farm Ambience coming very soon! Subscribe so you don't miss it 🐄🌙")
    } else {
      alert(`Browse ${name} on our YouTube channel — link in the nav above!`)
    }
  }

  return (
    <>
      {modalVisible && (
        <div
          className="modal-backdrop"
          onClick={(e) => { if (e.target === e.currentTarget) closeModal() }}
        >
          <div className="modal">
            <button className="modal-close" onClick={closeModal} aria-label="Close">✕</button>
            {modalSubmitted ? (
              <div className="modal-thanks">
                <span className="modal-thanks-icon">✨</span>
                <div className="modal-thanks-title">Sweet dreams ahead!</div>
                <p className="modal-thanks-sub">You&apos;re on the list. We&apos;ll see you at bedtime.</p>
              </div>
            ) : (
              <>
                <span className="modal-moon">🌙</span>
                <h2 className="modal-title">Never miss a new lullaby!</h2>
                <p className="modal-sub">Join thousands of parents — get new sleep sounds every week, free.</p>
                <form className="modal-form" action={handleModalSubmit}>
                  <input type="email" placeholder="your@email.com" required />
                  <button type="submit" className="btn btn-primary">Subscribe 🌟</button>
                </form>
                <p className="modal-fine">No spam. Unsubscribe anytime.</p>
              </>
            )}
          </div>
        </div>
      )}

      <canvas id="starfield" ref={starfieldRef} />
      <canvas id="rain-canvas" ref={rainCanvasRef} />

      <nav>
        <a href="#" className="nav-logo">
          <span className="moon-icon">🌙</span> Lullaby Farm
        </a>
        <ul className="nav-links">
          <li><a href="#sounds">Sleep Sounds</a></li>
          <li><a href="#about">About</a></li>
          <li><a href="#contact">Contact</a></li>
          <li><button className="nav-cta" onClick={() => setModalVisible(true)}>Subscribe Free</button></li>
        </ul>
      </nav>

      <section className="hero">
        <div className="sky">
          <div className="moon"></div>
          <div className="shooting-star"></div>

          <div className="hero-content">
            <div className="hero-badge">🌙 Gentle sleep music for babies &amp; toddlers</div>
            <h1 className="hero-title">
              Sweet Dreams at<br />
              <span className="teal">Old MacDonald&apos;s</span><br />
              <span className="moon-c">Lullaby Farm</span>
            </h1>
            <p className="hero-sub">Soothing sleep sounds to help your little one drift off gently — every single night.</p>
            <p className="hero-sub2">Rain &nbsp;·&nbsp; Wind &nbsp;·&nbsp; White Noise &nbsp;·&nbsp; Nature &nbsp;·&nbsp; Soft Melodies</p>
            <div className="hero-social">
              <a href="https://www.youtube.com/@SleepyFarmyard" target="_blank" rel="noopener noreferrer" className="soc-btn soc-yt">▶ Watch on YouTube</a>
              <a href="https://www.facebook.com/SleepyFarmyard" target="_blank" rel="noopener noreferrer" className="soc-btn soc-fb">Follow on Facebook</a>
            </div>
            <div className="sound-pills">
              <span className="pill">🌧 Rain Sounds</span>
              <span className="pill">🌬 Wind &amp; Breeze</span>
              <span className="pill">⬜ White Noise</span>
              <span className="pill">🌿 Nature Sounds</span>
              <span className="pill">🎵 Lullaby Melodies</span>
            </div>
            <div className="hero-buttons">
              <a href="#sounds" className="btn btn-primary">🎧 Explore Sleep Sounds</a>
            </div>
          </div>
        </div>

        <div className="farm-silhouette">
          <div className="sil-hill sh1"></div>
          <div className="sil-hill sh2"></div>
          <div className="sil-hill sh3"></div>
          <div className="sil-hill sh4"></div>
          <div className="sil-barn">
            <div className="sb-body">
              <div className="sb-roof"></div>
              <div className="sb-window"></div>
              <div className="sb-window2"></div>
              <div className="sb-door"></div>
            </div>
          </div>
          <div className="sil-tree t1"><div className="st-top"></div><div className="st-top2"></div><div className="st-trunk"></div></div>
          <div className="sil-tree t2"><div className="st-top"></div><div className="st-top2"></div><div className="st-trunk"></div></div>
          <div className="sil-tree t3"><div className="st-top"></div><div className="st-top2"></div><div className="st-trunk"></div></div>
          <div className="sil-tree t4"><div className="st-top"></div><div className="st-top2"></div><div className="st-trunk"></div></div>
          <div className="sil-tree t5"><div className="st-top"></div><div className="st-top2"></div><div className="st-trunk"></div></div>
          <div className="owl">🦉</div>
          <div className="firefly" style={{ bottom: '80px', left: '20%', animationDelay: '0s' }}></div>
          <div className="firefly" style={{ bottom: '100px', left: '35%', animationDelay: '1.5s' }}></div>
          <div className="firefly" style={{ bottom: '90px', left: '55%', animationDelay: '0.8s' }}></div>
          <div className="firefly" style={{ bottom: '70px', left: '70%', animationDelay: '2.3s' }}></div>
          <div className="firefly" style={{ bottom: '110px', left: '82%', animationDelay: '1.1s' }}></div>
          <div className="ground"></div>
        </div>
      </section>

      {/* Sleep Sounds */}
      <section className="sounds-section" id="sounds">
        <div className="container">
          <div className="section-tag">🎧 Sleep Sound Library</div>
          <h2 className="section-title">What Does Your Baby Need Tonight?</h2>
          <p className="section-sub">Every video is crafted to help babies and toddlers fall asleep peacefully — no interruptions, no talking.</p>
          <div className="sounds-grid">
            <div
              className="sound-card rain"
              onClick={() => handleSoundCardClick('Rain & Storms')}
              onMouseEnter={() => { rainGoalRef.current = 1 }}
              onMouseLeave={() => { rainGoalRef.current = 0 }}
            >
              <span className="sound-icon">🌧</span>
              <div className="sound-name">Rain &amp; Storms</div>
              <span className="sound-badge">Most Popular</span>
            </div>
            <div className="sound-card wind" onClick={() => handleSoundCardClick('Wind & Breeze')}>
              <span className="sound-icon">🌬</span>
              <div className="sound-name">Wind &amp; Breeze</div>
            </div>
            <div className="sound-card white" onClick={() => handleSoundCardClick('White Noise')}>
              <span className="sound-icon">🔆</span>
              <div className="sound-name">White Noise</div>
            </div>
            <div className="sound-card nature" onClick={() => handleSoundCardClick('Nature Sounds')}>
              <span className="sound-icon">🌿</span>
              <div className="sound-name">Nature Sounds</div>
            </div>
            <div className="sound-card melody" onClick={() => handleSoundCardClick('Lullaby Melodies')}>
              <span className="sound-icon">🎵</span>
              <div className="sound-name">Lullaby Melodies</div>
              <span className="sound-badge new">Fan Favourite</span>
            </div>
            <div className="sound-card farm" onClick={() => handleSoundCardClick('Farm Ambience')}>
              <span className="sound-icon">🐄</span>
              <div className="sound-name">Farm Ambience</div>
              <span className="sound-badge new">New!</span>
            </div>
          </div>
        </div>
      </section>

      {/* About Us */}
      <section className="about-section" id="about">
        <div className="container" style={{ textAlign: 'center' }}>
          <div className="section-tag" style={{ margin: '0 auto 1rem' }}>🌿 Our Story</div>
          <h2 className="section-title">About Sleepy Farmyard</h2>
          <div className="about-card">
            <p className="about-text">
              Welcome to Sleepy Farmyard — a peaceful corner of the internet made for tired parents and sleepy little ones.
              We create soothing sleep sounds inspired by the gentle world of Old MacDonald&apos;s farm. From soft rain falling
              on the barn roof, to wind through the trees, to white noise that feels like a warm summer night — every sound
              we make is crafted with love to help your baby drift off peacefully. We upload new sleep sounds every week on
              YouTube and Facebook, completely free. Because every baby deserves a good night&apos;s sleep, and every parent
              deserves a little rest too. 🌙
            </p>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section className="contact-section" id="contact">
        <div className="container">
          <div className="section-tag" style={{ margin: '0 auto 1rem' }}>✉️ Say Hello</div>
          <h2 className="section-title">Get in Touch</h2>
          <p className="section-sub" style={{ margin: '0 auto' }}>
            Have a question, collaboration idea, or just want to say hello? We&apos;d love to hear from you.
          </p>
          <a href="mailto:SleepyFarmyard@gmail.com" className="contact-email-btn">
            ✉ SleepyFarmyard@gmail.com
          </a>
        </div>
      </section>

      {/* Farm Strip */}
      <div className="night-farm-strip">
        <div className="nf-label">✦ The farm is sleeping too ✦</div>
        <div className="nf-inner">
          <span className="nf-animal">🐄</span>
          <span className="nf-animal">🐑</span>
          <span className="nf-animal">🐷</span>
          <span className="nf-animal">🐴</span>
          <span className="nf-animal">🐥</span>
          <span className="nf-animal">🦆</span>
          <span className="nf-animal">🦉</span>
        </div>
      </div>

      <footer>
        <div className="footer-logo">🌙 Old MacDonald&apos;s Lullaby Farm</div>
        <ul className="footer-links">
          <li><a href="#sounds">Sleep Sounds</a></li>
          <li><a href="#about">About</a></li>
          <li><a href="#contact">Contact</a></li>
          <li><a href="#">Blog</a></li>
        </ul>
        <p className="footer-copy">© 2026 Old MacDonald&apos;s Lullaby Farm &nbsp;·&nbsp; Made with 💙 for sleepy little ones everywhere</p>
      </footer>
    </>
  )
}
