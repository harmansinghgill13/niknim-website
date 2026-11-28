import { useState, useEffect } from 'react'

const START_REMAINING_S = ((16 * 24 + 21) * 60 + 57) * 60 + 23 // 16d 21h 57m 23s
const pad = (n) => String(n).padStart(2, '0')

function useCountdown() {
  const [remaining, setRemaining] = useState(START_REMAINING_S)
  useEffect(() => {
    const id = setInterval(() => setRemaining((s) => Math.max(0, s - 1)), 1000)
    return () => clearInterval(id)
  }, [])
  return {
    d: Math.floor(remaining / 86400),
    h: pad(Math.floor((remaining % 86400) / 3600)),
    m: pad(Math.floor((remaining % 3600) / 60)),
    s: pad(remaining % 60),
  }
}

export default function Occasions() {
  const { d, h, m, s } = useCountdown()

  return (
    <section className="occasions px" id="occasions">
      <div className="occ-head">
        <div className="occ-left">
          <h2>Shop by occasion</h2>
          <div className="deal">
            <span className="lbl">Deal ends in</span>
            <span className="chip">
              <span>{d}d</span><span>:</span><span>{h}h</span><span>:</span><span>{m}m</span><span>:</span><span>{s}s</span>
            </span>
          </div>
        </div>
        <a className="wlink" href="#">
          View all new occasion
          <svg viewBox="0 0 17 17" fill="none"><path d="M5 12l7-7M6 5h6v6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </a>
      </div>
      <div className="occ-grid">
        <div className="occ-col">
          <img src="/occ-1.png" alt="Mehendi-ready looks" />
          <img src="/occ-2.png" alt="Day-out everyday sets" />
        </div>
        <figure className="occ-mid">
          <img src="/occ-main.png" alt="Festive wear for celebrations" />
        </figure>
        <div className="occ-col">
          <img src="/occ-3.png" alt="Office-appropriate kurta sets" />
          <img src="/occ-4.png" alt="Travel-friendly co-ord sets" />
        </div>
      </div>
    </section>
  )
}
