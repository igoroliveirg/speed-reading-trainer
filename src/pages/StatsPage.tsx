import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Clock, BookOpen, Zap, Calendar } from 'lucide-react'
import * as storage from '../lib/storage'
import type { ReadingSession, Book } from '../types'

function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  return `${hours}h ${minutes}m`
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
  })
}

function StatCard({ icon: Icon, label, value, subValue }: { icon: typeof Clock; label: string; value: string; subValue?: string }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
      <div className="flex items-center gap-3 mb-2">
        <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
          <Icon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
        </div>
        <span className="text-sm text-gray-500 dark:text-gray-400">{label}</span>
      </div>
      <div className="text-3xl font-bold text-gray-900 dark:text-white">{value}</div>
      {subValue && <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">{subValue}</div>}
    </div>
  )
}

export default function StatsPage() {
  const [sessions, setSessions] = useState<ReadingSession[]>([])
  const [books, setBooks] = useState<Book[]>([])

  useEffect(() => {
    setSessions(storage.getSessions().sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime()))
    setBooks(storage.getBooks())
  }, [])

  const totalTime = sessions.reduce((sum, s) => sum + s.duration, 0)
  const totalWords = sessions.reduce((sum, s) => sum + s.wordsRead, 0)
  const avgWpm = sessions.length > 0 ? Math.round(sessions.reduce((sum, s) => sum + s.averageWpm, 0) / sessions.length) : 0

  const getBookTitle = (bookId: string) => books.find(b => b.id === bookId)?.title || 'Unknown Book'

  return (
    <div className="h-full flex flex-col bg-gray-50 dark:bg-gray-900">
      <header className="flex items-center gap-4 px-6 py-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <Link to="/" className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">Statistics</h1>
      </header>

      <main className="flex-1 overflow-auto p-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard icon={Clock} label="Total Reading Time" value={formatDuration(totalTime)} subValue={`${sessions.length} sessions`} />
          <StatCard icon={BookOpen} label="Words Read" value={totalWords.toLocaleString()} />
          <StatCard icon={Zap} label="Average WPM" value={`${avgWpm}`} />
          <StatCard icon={Calendar} label="Books in Library" value={`${books.length}`} />
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h2 className="font-semibold text-gray-900 dark:text-white">Recent Sessions</h2>
          </div>
          {sessions.length === 0 ? (
            <div className="p-8 text-center text-gray-500 dark:text-gray-400">
              No reading sessions yet. Start reading to see your progress!
            </div>
          ) : (
            <div className="divide-y divide-gray-200 dark:divide-gray-700">
              {sessions.slice(0, 20).map(session => (
                <div key={session.id} className="px-6 py-4 flex items-center justify-between">
                  <div>
                    <div className="font-medium text-gray-900 dark:text-white">{getBookTitle(session.bookId)}</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">{formatDate(session.startTime)}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium text-gray-900 dark:text-white">{session.wordsRead.toLocaleString()} words</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">{formatDuration(session.duration)} at {session.averageWpm} WPM</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
