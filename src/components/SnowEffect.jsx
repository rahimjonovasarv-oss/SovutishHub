import { useEffect, useRef } from 'react'

export default function SnowEffect({ active }) {
  const canvasRef = useRef(null)
  const flakesRef = useRef([])
  const rafRef = useRef(0)

  useEffect(() => {
    if (!active) {
      cancelAnimationFrame(rafRef.current)
      const c = canvasRef.current
      if (c) {
        const ctx = c.getContext('2d')
        ctx && ctx.clearRect(0, 0, c.width, c.height)
      }
      return
    }

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let w = 0
    let h = 0

    const resize = () => {
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = w
      canvas.height = h
      const count = Math.min(120, Math.floor((w * h) / 12000))
      flakesRef.current = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 2.5 + 1,
        s: Math.random() * 1.2 + 0.4,
        o: Math.random() * 0.5 + 0.35,
        drift: Math.random() * 0.6 - 0.3
      }))
    }

    resize()
    window.addEventListener('resize', resize)

    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      for (const f of flakesRef.current) {
        f.y += f.s
        f.x += f.drift + Math.sin(f.y * 0.01) * 0.3
        if (f.y > h) {
          f.y = -5
          f.x = Math.random() * w
        }
        if (f.x > w) f.x = 0
        if (f.x < 0) f.x = w
        ctx.beginPath()
        ctx.fillStyle = `rgba(255,255,255,${f.o})`
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2)
        ctx.fill()
      }
      rafRef.current = requestAnimationFrame(draw)
    }
    draw()

    return () => {
      cancelAnimationFrame(rafRef.current)
      window.removeEventListener('resize', resize)
    }
  }, [active])

  if (!active) return null

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 50
      }}
    />
  )
}
