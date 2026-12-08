import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { useInstallPrompt } from '../hooks/useInstallPrompt.js'

function InstallProbe() {
  const { canInstall, install } = useInstallPrompt()
  return (
    <div>
      <span>{canInstall ? 'ready' : 'idle'}</span>
      {canInstall && (
        <button type="button" onClick={install}>
          Install app
        </button>
      )}
    </div>
  )
}

describe('useInstallPrompt', () => {
  it('captures beforeinstallprompt, prompts on click, and clears state', async () => {
    const user = userEvent.setup()
    render(<InstallProbe />)

    expect(screen.getByText('idle')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Install app' })).not.toBeInTheDocument()

    const promptMock = vi.fn().mockResolvedValue(undefined)
    const event = new Event('beforeinstallprompt', { cancelable: true })
    event.prompt = promptMock
    event.userChoice = Promise.resolve({ outcome: 'accepted' })

    act(() => {
      window.dispatchEvent(event)
    })

    expect(event.defaultPrevented).toBe(true)
    const btn = screen.getByRole('button', { name: 'Install app' })
    expect(btn).toBeInTheDocument()

    await user.click(btn)
    expect(promptMock).toHaveBeenCalledTimes(1)
    expect(screen.getByText('idle')).toBeInTheDocument()
  })

  it('hides the button when appinstalled fires', () => {
    render(<InstallProbe />)

    const event = new Event('beforeinstallprompt', { cancelable: true })
    event.prompt = vi.fn()
    event.userChoice = Promise.resolve({ outcome: 'dismissed' })

    act(() => {
      window.dispatchEvent(event)
    })
    expect(screen.getByRole('button', { name: 'Install app' })).toBeInTheDocument()

    act(() => {
      window.dispatchEvent(new Event('appinstalled'))
    })
    expect(screen.queryByRole('button', { name: 'Install app' })).not.toBeInTheDocument()
  })
})
