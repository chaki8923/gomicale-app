'use client'

import Image from 'next/image'
import { useSyncExternalStore } from 'react'
import styles from './SeasonalAnimation.module.css'

const HOUR_MS = 60 * 60 * 1000
const DAY_MS = 24 * HOUR_MS
const TOKYO_OFFSET_MS = 9 * HOUR_MS
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

function shouldShowSleigh() {
  const tokyoDate = new Date(Date.now() + TOKYO_OFFSET_MS)
  return tokyoDate.getUTCMonth() === 11 && tokyoDate.getUTCDate() <= 25 &&
    !window.matchMedia(REDUCED_MOTION).matches
}

function subscribe(onChange: () => void) {
  const motionPreference = window.matchMedia(REDUCED_MOTION)
  let midnightTimer: number | undefined

  function scheduleMidnight() {
    window.clearTimeout(midnightTimer)
    const elapsedToday = (Date.now() + TOKYO_OFFSET_MS) % DAY_MS
    midnightTimer = window.setTimeout(refresh, DAY_MS - elapsedToday)
  }

  function refresh() {
    onChange()
    scheduleMidnight()
  }

  scheduleMidnight()
  motionPreference.addEventListener('change', onChange)
  document.addEventListener('visibilitychange', refresh)

  return () => {
    window.clearTimeout(midnightTimer)
    motionPreference.removeEventListener('change', onChange)
    document.removeEventListener('visibilitychange', refresh)
  }
}

export function SantaSleigh() {
  const showSleigh = useSyncExternalStore(subscribe, shouldShowSleigh, () => false)
  if (!showSleigh) return null

  return (
    <div className={styles.sleighOverlay} aria-hidden="true">
      <div className={styles.sleighTrack}>
        <Image
          className={styles.sleigh}
          src="/santa-sleigh.webp"
          alt=""
          width={720}
          height={367}
          unoptimized
          loading="eager"
        />
      </div>
    </div>
  )
}
