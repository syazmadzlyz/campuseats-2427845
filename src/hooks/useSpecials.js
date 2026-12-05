import { useEffect, useState } from 'react'
import { subscribeToSpecials } from '../services/vendors.js'

export function useSpecials(vendors) {
  const [specials, setSpecials] = useState([])

  useEffect(() => {
    if (vendors.length === 0) return

    const unsubscribe = subscribeToSpecials(
      vendors,
      (data) => setSpecials(data),
      () => setSpecials([])
    )

    return unsubscribe
  }, [vendors])

  return vendors.length === 0 ? [] : specials
}
