export interface Folder {
  id: string
  name: string
  color: string
  createdAt: string
}

export interface Book {
  id: string
  title: string
  author: string
  coverImage?: string
  chapters: Chapter[]
  totalWords: number
  addedAt: string
  lastOpenedAt?: string
  epubData?: string // Base64 encoded epub for storage
  folderId?: string // Optional folder assignment
}

export interface Chapter {
  id: string
  title: string
  order: number
  wordCount: number
  href: string
}

export interface ReadingProgress {
  bookId: string
  chapterId: string
  wordIndex: number
  lastReadAt: string
  completedChapters: string[]
}

export interface ReadingSession {
  id: string
  bookId: string
  startTime: string
  endTime?: string
  duration: number
  wordsRead: number
  averageWpm: number
}

export interface AppSettings {
  fontSize: number
  fontFamily: string
  textColor: string
  backgroundColor: string
  focalPointColor: string
  showFocalPoint: boolean
  defaultWpm: number
  pauseOnPunctuation: boolean
  punctuationDelay: number
  theme: 'light' | 'dark' | 'system'
}

export const DEFAULT_SETTINGS: AppSettings = {
  fontSize: 48,
  fontFamily: 'Georgia, serif',
  textColor: '#1a1a1a',
  backgroundColor: '#f5f5f5',
  focalPointColor: '#e63946',
  showFocalPoint: true,
  defaultWpm: 300,
  pauseOnPunctuation: true,
  punctuationDelay: 150,
  theme: 'light'
}
