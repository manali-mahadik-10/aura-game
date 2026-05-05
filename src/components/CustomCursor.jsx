import { useEffect, useRef } from 'react'

export default function CustomCursor() {
  const dotRef  = useRef(null)
  const ringRef = useRef(null)

  useEffect(() => {
    const dot  = dotRef.current
    const ring = ringRef.current
    if (!dot || !ring) return

    let mouseX = window.innerWidth  / 2
    let mouseY = window.innerHeight / 2
    let ringX  = mouseX
    let ringY  = mouseY
    let rafId

    const onMove = (e) => {
      mouseX = e.clientX
      mouseY = e.clientY
      dot.style.transform =
        `translate(${mouseX - 4}px, ${mouseY - 4}px)`
    }

    const animate = () => {
      ringX += (mouseX - ringX) * 0.08
      ringY += (mouseY - ringY) * 0.08
      ring.style.transform =
        `translate(${ringX - 20}px, ${ringY - 20}px)`
      rafId = requestAnimationFrame(animate)
    }

    const onEnter = () => ring.classList.add('cursor-hover')
    const onLeave = () => ring.classList.remove('cursor-hover')

    document.querySelectorAll('[data-cursor="hover"]')
      .forEach(el => {
        el.addEventListener('mouseenter', onEnter)
        el.addEventListener('mouseleave', onLeave)
      })

    window.addEventListener('mousemove', onMove)
    rafId = requestAnimationFrame(animate)

    return () => {
      window.removeEventListener('mousemove', onMove)
      cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <>
      <div ref={dotRef} style={{
        position: 'fixed',
        top: 0, left: 0,
        width: 8, height: 8,
        borderRadius: '50%',
        background: '#c4a8ff',
        pointerEvents: 'none',
        zIndex: 9999,
        boxShadow: '0 0 6px 2px rgba(196,168,255,0.8)',
        willChange: 'transform',
      }} />
      <div ref={ringRef} style={{
        position: 'fixed',
        top: 0, left: 0,
        width: 40, height: 40,
        borderRadius: '50%',
        border: '1px solid rgba(196,168,255,0.5)',
        pointerEvents: 'none',
        zIndex: 9998,
        willChange: 'transform',
        transition: 'width 0.2s, height 0.2s, border-color 0.2s',
      }} />
    </>
  )
}