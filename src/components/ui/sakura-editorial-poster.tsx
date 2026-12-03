import { useRef, type CSSProperties, type ReactNode } from 'react'
import { useScroll, useSpring, type MotionStyle } from 'motion/react'
import * as motion from 'motion/react-m'
import './sakura-editorial-poster.css'

export type SakuraEditorialPosterProps = {
  title: string
  scene: ReactNode
  variant?: 'collection' | 'product' | 'feature'
  children?: ReactNode
  className?: string
  forceProgress?: number
}

export function SakuraEditorialPoster({
  title, scene, variant = 'collection', children, className, forceProgress,
}: SakuraEditorialPosterProps) {
  const card = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: card, offset: ['start end', 'start 56%'] })
  const progress = useSpring(scrollYProgress, { stiffness: 170, damping: 32, restDelta: 0.002 })
  const letters = Array.from(title.toUpperCase().normalize('NFC'))
  const centre = (letters.length - 1) / 2
  const style = {
    '--poster-progress': forceProgress !== undefined && Number.isFinite(forceProgress)
      ? Math.max(0, Math.min(1, forceProgress))
      : progress,
  } as MotionStyle

  return <motion.div
    ref={card}
    className={`sakura-poster sakura-poster--${variant}${className ? ` ${className}` : ''}`}
    style={style}
  >
    <div className="sakura-poster__scene">{scene}</div>
    <div className="sakura-poster__scrim" aria-hidden="true" />
    <div className="sakura-poster__title" aria-hidden="true" style={{ '--poster-letters': letters.length || 1 } as CSSProperties}>
      {letters.map((letter, index) => {
        const offset = centre ? (index - centre) / centre : 0
        return <span key={index} className="sakura-poster__letter" style={{
          '--letter-delay': Math.abs(offset) * 0.36,
          '--letter-x': -offset,
        } as CSSProperties}>{letter}</span>
      })}
    </div>
    {children && <div className="sakura-poster__sheet">{children}</div>}
  </motion.div>
}

export default SakuraEditorialPoster
