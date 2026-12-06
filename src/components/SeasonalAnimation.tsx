import type { CSSProperties } from 'react'
import styles from './SeasonalAnimation.module.css'
import { SantaSleigh } from './SantaSleigh'

const SEASON: 'autumn' | 'winter' = 'winter'

const leaves = {
  left: [
    { x: 24, drift: 18, size: 17, duration: 10, delay: -6.4, color: '#d8542d' },
    { x: 66, drift: -14, size: 13, duration: 12, delay: -1.8, color: '#b86a25' },
    { x: 49, drift: 16, size: 19, duration: 14, delay: -9.2, color: '#b84731' },
    { x: 78, drift: -25, size: 12, duration: 11, delay: -7.3, color: '#b87c28' },
    { x: 19, drift: 21, size: 15, duration: 13, delay: -3.6, color: '#c6512b' },
  ],
  right: [
    { x: 73, drift: -19, size: 18, duration: 11, delay: -3.3, color: '#cb4c29' },
    { x: 36, drift: 18, size: 14, duration: 13, delay: -9.7, color: '#b77428' },
    { x: 51, drift: -14, size: 17, duration: 9, delay: -5.5, color: '#ba5237' },
    { x: 25, drift: 23, size: 13, duration: 15, delay: -4.8, color: '#c17d2d' },
    { x: 76, drift: -22, size: 16, duration: 12, delay: -10.4, color: '#d36832' },
  ],
}

const snowflakes = Array.from({ length: 40 }, (_, index) => {
  const x = (index * 37) % 97 + 1.5
  const duration = 10 + (index * 7) % 11

  return {
    x,
    drift: (index * 29) % 35 - 17,
    size: x < 22 || x > 78 ? 8 + (index * 3) % 7 : 5 + (index * 3) % 4,
    duration,
    delay: -((index * 3.73) % duration),
  }
})

function AutumnLeaves() {
  return Object.entries(leaves).map(([side, lane]) => (
    <div key={side} className={styles.lane} data-side={side}>
      {lane.map(({ x, drift, size, duration, delay, color }) => (
        <span
          key={x}
          className={styles.particle}
          style={{
            '--x': `${x}%`,
            '--drift': `${drift}px`,
            '--size': `${size}px`,
            '--duration': `${duration}s`,
            '--delay': `${delay}s`,
            '--leaf-color': color,
          } as CSSProperties}
        >
          <span className={styles.shape} />
        </span>
      ))}
    </div>
  ))
}

function Snowfall() {
  return (
    <div className={styles.snowfall}>
      {snowflakes.map(({ x, drift, size, duration, delay }, index) => (
        <span
          key={x}
          className={`${styles.particle} ${styles.snowflake}`}
          data-crystal={size >= 11 && index % 2 === 0 ? '' : undefined}
          style={{
            '--x': `${x}%`,
            '--drift': `${drift}px`,
            '--size': `${size}px`,
            '--duration': `${duration}s`,
            '--delay': `${delay}s`,
          } as CSSProperties}
        />
      ))}
    </div>
  )
}

export function SeasonalAnimation() {
  const effects = {
    autumn: { particles: <AutumnLeaves />, sleigh: null },
    winter: { particles: <Snowfall />, sleigh: <SantaSleigh /> },
  }
  const { particles, sleigh } = effects[SEASON]

  return (
    <>
      <div className={styles.overlay} data-season={SEASON} aria-hidden="true">
        {particles}
      </div>
      {sleigh}
    </>
  )
}
