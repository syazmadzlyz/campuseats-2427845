import { useEffect, useState } from 'react'

export function useSubscription(subscribe, deps, initial = null) {
  const [state, setState] = useState({
    data: initial,
    error: null,
    loadedKey: null,
  })

  const hasMissing = deps.some((d) => d == null)
  const key = hasMissing ? null : JSON.stringify(deps)

  useEffect(() => {
    if (key === null) return

    const args = JSON.parse(key)
    const unsubscribe = subscribe(
      ...args,
      (value) => {
        setState({ data: value, error: null, loadedKey: key })
      },
      (err) => {
        setState((prev) => ({
          ...prev,
          error: err.message,
          loadedKey: key,
        }))
      }
    )

    return unsubscribe
  }, [subscribe, key])

  const loading = key === null || state.loadedKey !== key

  return {
    data: state.data,
    loading,
    error: state.error,
  }
}
