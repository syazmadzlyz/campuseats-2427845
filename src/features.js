export function getSpecialEndDate(specialEndsAt) {
  if (!specialEndsAt) {
    return null
  }

  if (typeof specialEndsAt.toDate === 'function') {
    return specialEndsAt.toDate()
  }

  const parsed = new Date(specialEndsAt)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

export function getSecondsRemaining(endDate, nowMs = Date.now()) {
  if (!endDate) {
    return 0
  }

  return Math.max(0, Math.ceil((endDate.getTime() - nowMs) / 1000))
}

export function formatCountdown(totalSeconds) {
  if (totalSeconds <= 0) {
    return '00:00:00'
  }

  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  return [hours, minutes, seconds]
    .map((value) => String(value).padStart(2, '0'))
    .join(':')
}

export function getSpecialCountdown(specialEndsAt, nowMs = Date.now()) {
  const endDate = getSpecialEndDate(specialEndsAt)
  const secondsRemaining = getSecondsRemaining(endDate, nowMs)

  return {
    endDate,
    secondsRemaining,
    ended: secondsRemaining === 0,
    formatted: formatCountdown(secondsRemaining),
  }
}
