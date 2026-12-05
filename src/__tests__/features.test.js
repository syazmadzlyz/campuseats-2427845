import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getSpecialCountdown } from '../features.js'

describe('daily special countdown', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-05T19:55:00+08:00'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('formats 2 hours and 5 minutes remaining', () => {
    const result = getSpecialCountdown('2026-12-05T22:00:00+08:00')

    expect(result.ended).toBe(false)
    expect(result.formatted).toBe('02:05:00')
  })

  it('formats countdown under 1 minute', () => {
    const result = getSpecialCountdown('2026-12-05T19:55:42+08:00')

    expect(result.ended).toBe(false)
    expect(result.formatted).toBe('00:00:42')
  })

  it('marks the special as ended when time has passed', () => {
    const result = getSpecialCountdown('2026-12-05T19:00:00+08:00')

    expect(result.ended).toBe(true)
    expect(result.secondsRemaining).toBe(0)
    expect(result.formatted).toBe('00:00:00')
  })
})
