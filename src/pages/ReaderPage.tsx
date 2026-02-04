import { useState, useEffect, useCallback, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { RSVPDisplay } from '../components/RSVPDisplay'
import { ReaderControls } from '../components/ReaderControls'
import { useRSVP } from '../hooks/useRSVP'
import { useKeyboard } from '../hooks/useKeyboard'
import { useSettings } from '../context/SettingsContext'
import * as storage from '../lib/storage'
import { getChapterContent } from '../lib/epub'
import type { Book, ReadingProgress, ReadingSession } from '../types'

export default function ReaderPage() {
  const { bookId } = useParams<{ bookId: string }>()
  const navigate = useNavigate()
  const { settings, updateSettings } = useSettings()

  const [book, setBook] = useState<Book | null>(null)
  const [words, setWords] = useState<string[]>([])
  const [savedPosition, setSavedPosition] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const sessionRef = useRef<{ id: string; startTime: Date; wordsRead: number } | null>(null)

  const rsvp = useRSVP({
    words,
    initialWpm: settings.defaultWpm,
    initialPosition: savedPosition,
    pauseOnPunctuation: settings.pauseOnPunctuation,
    punctuationDelay: settings.punctuationDelay
  })

  // Load book and all chapters
  useEffect(() => {
    const loadBook = async () => {
      if (!bookId) return

      const foundBook = storage.getBook(bookId)
      if (!foundBook) {
        setError('Book not found')
        setIsLoading(false)
        return
      }
      setBook(foundBook)
      storage.updateBookLastOpened(bookId)

      if (!foundBook.epubData) {
        setError('Book data not found')
        setIsLoading(false)
        return
      }

      // Load saved position first
      const progress = storage.getProgress(foundBook.id)
      if (progress && progress.wordIndex > 0) {
        setSavedPosition(progress.wordIndex)
      }

      // Load ALL chapters at once
      try {
        const allWords: string[] = []
        for (const chapter of foundBook.chapters) {
          const chapterWords = await getChapterContent(foundBook.epubData, chapter.id)
          allWords.push(...chapterWords)
        }
        setWords(allWords)
      } catch (err) {
        setError('Failed to load book content')
      } finally {
        setIsLoading(false)
      }
    }
    loadBook()
  }, [bookId])

  // Session tracking
  useEffect(() => {
    if (rsvp.isPlaying && !sessionRef.current && bookId) {
      sessionRef.current = {
        id: crypto.randomUUID(),
        startTime: new Date(),
        wordsRead: 0
      }
    }
  }, [rsvp.isPlaying, bookId])

  // Save progress when pausing
  const saveProgress = useCallback(() => {
    if (!book) return

    const progress: ReadingProgress = {
      bookId: book.id,
      chapterId: 'full-book',
      wordIndex: rsvp.currentIndex,
      lastReadAt: new Date().toISOString(),
      completedChapters: []
    }
    storage.saveProgress(progress)

    // End session
    if (sessionRef.current) {
      const session: ReadingSession = {
        id: sessionRef.current.id,
        bookId: book.id,
        startTime: sessionRef.current.startTime.toISOString(),
        endTime: new Date().toISOString(),
        duration: Math.floor((Date.now() - sessionRef.current.startTime.getTime()) / 1000),
        wordsRead: rsvp.currentIndex - sessionRef.current.wordsRead,
        averageWpm: rsvp.wpm
      }
      if (session.duration > 5) storage.saveSession(session)
      sessionRef.current = null
    }
  }, [book, rsvp.currentIndex, rsvp.wpm])

  useEffect(() => {
    if (!rsvp.isPlaying) saveProgress()
  }, [rsvp.isPlaying, saveProgress])

  const handleExit = () => {
    rsvp.pause()
    saveProgress()
    navigate('/')
  }

  const handleWpmChange = useCallback((newWpm: number) => {
    rsvp.setWpm(newWpm)
    updateSettings({ defaultWpm: newWpm })
  }, [rsvp, updateSettings])

  useKeyboard({
    onTogglePlay: rsvp.toggle,
    onIncreaseWpm: () => handleWpmChange(Math.min(1500, rsvp.wpm + 100)),
    onDecreaseWpm: () => handleWpmChange(Math.max(100, rsvp.wpm - 100)),
    onSkipForward: () => rsvp.skipForward(10),
    onSkipBackward: () => rsvp.skipBackward(10),
    onEscape: handleExit
  })

  if (isLoading && !book) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (error || !book) {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-900">
        <p className="text-red-500 mb-4">{error || 'Book not found'}</p>
        <button onClick={() => navigate('/')} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
          Return to Library
        </button>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-3">
          <button onClick={handleExit} className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg" title="Back (Esc)">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="font-semibold text-gray-900 dark:text-white truncate max-w-[300px]">{book.title}</h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">{book.author}</p>
          </div>
        </div>
        <div className="text-sm text-gray-500 dark:text-gray-400">
          {words.length.toLocaleString()} words
        </div>
      </header>

      {/* RSVP Display */}
      <main className="flex-1 flex items-center justify-center">
        {isLoading ? (
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
        ) : (
          <RSVPDisplay word={rsvp.currentWord} />
        )}
      </main>

      {/* Controls */}
      <ReaderControls
        isPlaying={rsvp.isPlaying}
        wpm={rsvp.wpm}
        progress={rsvp.progress}
        currentIndex={rsvp.currentIndex}
        totalWords={words.length}
        onTogglePlay={rsvp.toggle}
        onWpmChange={handleWpmChange}
        onSkipBack={() => rsvp.skipBackward(10)}
        onSkipForward={() => rsvp.skipForward(10)}
      />
    </div>
  )
}
