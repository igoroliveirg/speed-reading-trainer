import type { Book, Folder, ReadingProgress, ReadingSession, AppSettings } from '../types'
import { DEFAULT_SETTINGS } from '../types'

const STORAGE_KEYS = {
  BOOKS: 'speed-reader-books',
  FOLDERS: 'speed-reader-folders',
  PROGRESS: 'speed-reader-progress',
  SESSIONS: 'speed-reader-sessions',
  SETTINGS: 'speed-reader-settings'
}

// Books
export function getBooks(): Book[] {
  const data = localStorage.getItem(STORAGE_KEYS.BOOKS)
  return data ? JSON.parse(data) : []
}

export function saveBook(book: Book): void {
  const books = getBooks()
  const existingIndex = books.findIndex(b => b.id === book.id)
  if (existingIndex >= 0) {
    books[existingIndex] = book
  } else {
    books.push(book)
  }
  localStorage.setItem(STORAGE_KEYS.BOOKS, JSON.stringify(books))
}

export function getBook(bookId: string): Book | undefined {
  return getBooks().find(b => b.id === bookId)
}

export function deleteBook(bookId: string): void {
  const books = getBooks().filter(b => b.id !== bookId)
  localStorage.setItem(STORAGE_KEYS.BOOKS, JSON.stringify(books))
  // Also delete progress
  const progress = getAllProgress()
  delete progress[bookId]
  localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(progress))
}

export function updateBookLastOpened(bookId: string): void {
  const book = getBook(bookId)
  if (book) {
    book.lastOpenedAt = new Date().toISOString()
    saveBook(book)
  }
}

export function updateBookFolder(bookId: string, folderId: string | undefined): void {
  const book = getBook(bookId)
  if (book) {
    book.folderId = folderId
    saveBook(book)
  }
}

// Folders
export function getFolders(): Folder[] {
  const data = localStorage.getItem(STORAGE_KEYS.FOLDERS)
  return data ? JSON.parse(data) : []
}

export function saveFolder(folder: Folder): void {
  const folders = getFolders()
  const existingIndex = folders.findIndex(f => f.id === folder.id)
  if (existingIndex >= 0) {
    folders[existingIndex] = folder
  } else {
    folders.push(folder)
  }
  localStorage.setItem(STORAGE_KEYS.FOLDERS, JSON.stringify(folders))
}

export function deleteFolder(folderId: string): void {
  const folders = getFolders().filter(f => f.id !== folderId)
  localStorage.setItem(STORAGE_KEYS.FOLDERS, JSON.stringify(folders))
  // Remove folder assignment from books
  const books = getBooks()
  books.forEach(book => {
    if (book.folderId === folderId) {
      book.folderId = undefined
      saveBook(book)
    }
  })
}

// Progress
function getAllProgress(): Record<string, ReadingProgress> {
  const data = localStorage.getItem(STORAGE_KEYS.PROGRESS)
  return data ? JSON.parse(data) : {}
}

export function getProgress(bookId: string): ReadingProgress | null {
  return getAllProgress()[bookId] || null
}

export function saveProgress(progress: ReadingProgress): void {
  const allProgress = getAllProgress()
  allProgress[progress.bookId] = progress
  localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(allProgress))
}

// Sessions
export function getSessions(): ReadingSession[] {
  const data = localStorage.getItem(STORAGE_KEYS.SESSIONS)
  return data ? JSON.parse(data) : []
}

export function saveSession(session: ReadingSession): void {
  const sessions = getSessions()
  sessions.push(session)
  // Keep only last 100 sessions
  if (sessions.length > 100) {
    sessions.shift()
  }
  localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(sessions))
}

// Settings
export function getSettings(): AppSettings {
  const data = localStorage.getItem(STORAGE_KEYS.SETTINGS)
  return data ? { ...DEFAULT_SETTINGS, ...JSON.parse(data) } : DEFAULT_SETTINGS
}

export function updateSettings(updates: Partial<AppSettings>): AppSettings {
  const current = getSettings()
  const updated = { ...current, ...updates }
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updated))
  return updated
}
