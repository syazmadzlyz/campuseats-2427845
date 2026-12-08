import { useCallback, useEffect, useState } from 'react'

export function useInstallPrompt() {
  const [promptEvent, setPromptEvent] = useState(null)

  useEffect(() => {
    function handleBeforeInstallPrompt(event) {
      event.preventDefault()
      setPromptEvent(event)
    }

    function handleAppInstalled() {
      setPromptEvent(null)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    window.addEventListener('appinstalled', handleAppInstalled)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.removeEventListener('appinstalled', handleAppInstalled)
    }
  }, [])

  const install = useCallback(async () => {
    if (!promptEvent) return null
    await promptEvent.prompt()
    const result = await promptEvent.userChoice
    setPromptEvent(null)
    return result
  }, [promptEvent])

  return {
    canInstall: Boolean(promptEvent),
    install,
  }
}
