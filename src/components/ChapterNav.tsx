import { ChevronDown } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import type { Chapter } from '../types'

interface ChapterNavProps {
  chapters: Chapter[]
  currentChapterId: string
  onChapterSelect: (chapterId: string) => void
}

export function ChapterNav({ chapters, currentChapterId, onChapterSelect }: ChapterNavProps) {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const currentChapter = chapters.find(ch => ch.id === currentChapterId)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div ref={dropdownRef} className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
      >
        <span className="max-w-[200px] truncate">{currentChapter?.title || 'Select Chapter'}</span>
        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-1 w-64 max-h-80 overflow-auto bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50">
          {chapters.map(chapter => (
            <button
              key={chapter.id}
              onClick={() => { onChapterSelect(chapter.id); setIsOpen(false) }}
              className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 ${
                chapter.id === currentChapterId ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' : 'text-gray-700 dark:text-gray-200'
              }`}
            >
              <div className="truncate">{chapter.title}</div>
              <div className="text-xs text-gray-400">{chapter.wordCount.toLocaleString()} words</div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
