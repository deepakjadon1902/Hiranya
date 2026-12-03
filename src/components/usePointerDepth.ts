import { useEffect, useRef, type PointerEvent } from 'react'

export function usePointerDepth<T extends HTMLElement>() {
  const frame = useRef<number | null>(null)
  const point = useRef({ x: 0, y: 0 })

  function cancelFrame() {
    if (frame.current !== null) cancelAnimationFrame(frame.current)
    frame.current = null
  }

  useEffect(() => () => {
    if (frame.current !== null) cancelAnimationFrame(frame.current)
  }, [])

  function onPointerEnter({ currentTarget, pointerType }: PointerEvent<T>) {
    if (pointerType !== 'mouse' || !window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return
    currentTarget.dataset.depthActive = 'true'
  }

  function onPointerMove({ currentTarget, clientX, clientY, pointerType }: PointerEvent<T>) {
    if (pointerType !== 'mouse' || currentTarget.dataset.depthActive !== 'true') return
    point.current = { x: clientX, y: clientY }
    if (frame.current !== null) return
    frame.current = requestAnimationFrame(() => {
      frame.current = null
      const rect = currentTarget.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      const x = Math.max(-1, Math.min(1, 2 * (point.current.x - rect.left) / rect.width - 1))
      const y = Math.max(-1, Math.min(1, 2 * (point.current.y - rect.top) / rect.height - 1))
      currentTarget.style.setProperty('--pointer-depth-x', x.toFixed(3))
      currentTarget.style.setProperty('--pointer-depth-y', y.toFixed(3))
    })
  }

  function reset({ currentTarget }: PointerEvent<T>) {
    cancelFrame()
    delete currentTarget.dataset.depthActive
    currentTarget.style.removeProperty('--pointer-depth-x')
    currentTarget.style.removeProperty('--pointer-depth-y')
  }

  return { onPointerEnter, onPointerMove, onPointerLeave: reset, onPointerCancel: reset }
}
