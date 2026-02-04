import { useState, useRef, useCallback, useEffect } from 'react'

interface UseRSVPOptions {
  words: string[]
  initialWpm?: number
  initialPosition?: number
  pauseOnPunctuation?: boolean
  punctuationDelay?: number
  onPositionChange?: (index: number) => void
}

const PUNCTUATION_REGEX = /[.!?;:]$/

export function useRSVP(options: UseRSVPOptions) {
  const {
    words,
    initialWpm = 300,
    initialPosition = 0,
    pauseOnPunctuation = true,
    punctuationDelay = 150,
    onPositionChange
  } = options

  const [currentIndex, setCurrentIndex] = useState(initialPosition)
  const [isPlaying, setIsPlaying] = useState(false)
  const [wpm, setWpm] = useState(initialWpm)

  const timerRef = useRef<number | null>(null)
  const wordsRef = useRef(words)
  wordsRef.current = words

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const scheduleNextWord = useCallback(() => {
    const baseDelay = (60 / wpm) * 1000
    const currentWord = wordsRef.current[currentIndex]

    let delay = baseDelay
    if (pauseOnPunctuation && currentWord && PUNCTUATION_REGEX.test(currentWord)) {
      delay += punctuationDelay
    }

    timerRef.current = window.setTimeout(() => {
      setCurrentIndex(prev => {
        const next = prev + 1
        if (next >= wordsRef.current.length) {
          setIsPlaying(false)
          return prev
        }
        return next
      })
    }, delay)
  }, [wpm, currentIndex, pauseOnPunctuation, punctuationDelay])

  useEffect(() => {
    if (isPlaying && words.length > 0) {
      scheduleNextWord()
    }
    return clearTimer
  }, [isPlaying, currentIndex, scheduleNextWord, clearTimer, words.length])

  useEffect(() => {
    onPositionChange?.(currentIndex)
  }, [currentIndex, onPositionChange])

  useEffect(() => {
    if (words.length > 0) {
      setCurrentIndex(Math.min(initialPosition, words.length - 1))
    }
    setIsPlaying(false)
  }, [words, initialPosition])

  const play = useCallback(() => {
    if (currentIndex >= words.length - 1) {
      setCurrentIndex(0)
    }
    setIsPlaying(true)
  }, [currentIndex, words.length])

  const pause = useCallback(() => {
    setIsPlaying(false)
    clearTimer()
  }, [clearTimer])

  const toggle = useCallback(() => {
    if (isPlaying) pause()
    else play()
  }, [isPlaying, play, pause])

  const skipForward = useCallback((count = 10) => {
    setCurrentIndex(prev => Math.min(prev + count, words.length - 1))
  }, [words.length])

  const skipBackward = useCallback((count = 10) => {
    setCurrentIndex(prev => Math.max(prev - count, 0))
  }, [])

  const jumpToPosition = useCallback((index: number) => {
    setCurrentIndex(Math.max(0, Math.min(index, words.length - 1)))
  }, [words.length])

  const reset = useCallback(() => {
    setCurrentIndex(0)
    setIsPlaying(false)
    clearTimer()
  }, [clearTimer])

  const progress = words.length > 0 ? (currentIndex / (words.length - 1)) * 100 : 0

  return {
    currentWord: words[currentIndex] || '',
    currentIndex,
    isPlaying,
    wpm,
    progress,
    play,
    pause,
    toggle,
    setWpm,
    skipForward,
    skipBackward,
    jumpToPosition,
    reset
  }
}
