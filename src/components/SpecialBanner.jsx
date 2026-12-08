import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { useAuth } from '../hooks/useAuth.js'
import { getSpecialCountdown } from '../features.js'

function SpecialCountdown({ item, name }) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const intervalId = setInterval(() => {
      setNow(Date.now())
    }, 1000)

    return () => clearInterval(intervalId)
  }, [])

  const { endDate, ended, formatted } = getSpecialCountdown(
    item.specialEndsAt,
    now
  )
  const endLabel = endDate
    ? endDate.toLocaleTimeString('en-MY', {
        hour: 'numeric',
        minute: '2-digit',
      })
    : ''

  return (
    <aside className="card">
      <p className="tag">Today’s special for {name}</p>
      <h3>{item.name}</h3>
      <p className="muted">{item.description}</p>
      <p className="price">RM {item.price.toFixed(2)}</p>

      {!ended ? (
        <p>
          Ends at {endLabel} · Time left: <strong>{formatted}</strong>
        </p>
      ) : (
        <p className="muted">Today's special has ended.</p>
      )}
    </aside>
  )
}

function SpecialBanner({ item }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading || !item) {
    return null
  }

  if (!user) {
    return (
      <aside className="card">
        <Link
          to="/login"
          state={{ from: `${location.pathname}${location.search}` }}
        >
          Log in to see today’s special
        </Link>
      </aside>
    )
  }

  const name = user.displayName || user.email?.split('@')[0] || 'there'
  return <SpecialCountdown item={item} name={name} />
}

export default SpecialBanner
