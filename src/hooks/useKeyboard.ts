import { useEffect, useCallback } from 'react'

interface KeyboardActions {
  onTogglePlay?: () => void
  onIncreaseWpm?: () => void
  onDecreaseWpm?: () => void
  onSkipForward?: () => void
  onSkipBackward?: () => void
  onNextChapter?: () => void
  onPrevChapter?: () => void
  onEscape?: () => void
}

export function useKeyboard(actions: KeyboardActions, enabled = true) {
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
      return
    }

    switch (event.code) {
      case 'Space':
        event.preventDefault()
        actions.onTogglePlay?.()
        break
      case 'ArrowUp':
        event.preventDefault()
        actions.onIncreaseWpm?.()
        break
      case 'ArrowDown':
        event.preventDefault()
        actions.onDecreaseWpm?.()
        break
      case 'ArrowRight':
        event.preventDefault()
        actions.onSkipForward?.()
        break
      case 'ArrowLeft':
        event.preventDefault()
        actions.onSkipBackward?.()
        break
      case 'BracketRight':
        event.preventDefault()
        actions.onNextChapter?.()
        break
      case 'BracketLeft':
        event.preventDefault()
        actions.onPrevChapter?.()
        break
      case 'Escape':
        event.preventDefault()
        actions.onEscape?.()
        break
    }
  }, [actions])

  useEffect(() => {
    if (!enabled) return
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown, enabled])
}
