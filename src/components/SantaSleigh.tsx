'use client'

import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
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

function SleighFlight() {
  const t = useTranslations('common')
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [canPoke, setCanPoke] = useState(false)
  const [reaction, setReaction] = useState(0)

  useEffect(() => {
    const button = buttonRef.current
    if (!button) return

    const observer = new IntersectionObserver(([entry]) => {
      setCanPoke(entry.intersectionRatio === 1)
    }, { threshold: 1 })

    observer.observe(button)
    return () => observer.disconnect()
  }, [])

  return (
    <div className={styles.sleighOverlay}>
      <div className={styles.sleighTrack}>
        <div className={styles.sleighFigure}>
          <Image
            className={styles.sleigh}
            src="/santa-sleigh.webp"
            alt=""
            width={720}
            height={367}
            unoptimized
            loading="eager"
          />
          <Image
            key={reaction}
            className={reaction ? `${styles.angryHead} ${styles.angryHeadActive}` : styles.angryHead}
            src="/santa-angry-face.webp"
            alt=""
            width={384}
            height={352}
            unoptimized
            loading="eager"
            onAnimationEnd={() => setReaction(current => current === reaction ? 0 : current)}
          />
          <button
            ref={buttonRef}
            className={styles.sleighButton}
            type="button"
            disabled={!canPoke}
            aria-hidden={!canPoke}
            aria-label={t('pokeSanta')}
            onClick={() => setReaction(current => current + 1)}
          />
        </div>
      </div>
      <span className="sr-only" role="status">{reaction > 0 ? t('santaAngry') : ''}</span>
    </div>
  )
}

export function SantaSleigh() {
  const showSleigh = useSyncExternalStore(subscribe, shouldShowSleigh, () => false)
  return showSleigh ? <SleighFlight /> : null
}
