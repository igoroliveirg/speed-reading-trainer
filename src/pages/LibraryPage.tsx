import { useState, useEffect, useRef } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Plus, BookOpen, BarChart3, Settings, Trash2, FolderPlus, Folder, ArrowLeft, FolderInput } from 'lucide-react'
import * as storage from '../lib/storage'
import { parseEpubFile } from '../lib/epub'
import type { Book, Folder as FolderType } from '../types'

const FOLDER_COLORS = [
  '#3b82f6', '#8b5cf6', '#ec4899', '#f97316', '#22c55e', '#06b6d4', '#eab308', '#ef4444'
]

function FolderCard({ folder, onClick, onDelete }: { folder: FolderType; onClick: () => void; onDelete: () => void }) {
  const bookCount = storage.getBooks().filter(b => b.folderId === folder.id).length

  return (
    <div
      className="group relative bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-xl transition-all cursor-pointer"
      onClick={onClick}
    >
      <div className="aspect-[3/4] rounded-t-xl relative overflow-hidden flex items-center justify-center" style={{ backgroundColor: folder.color + '20' }}>
        <Folder className="w-20 h-20" style={{ color: folder.color }} />
        <button
          onClick={(e) => { e.stopPropagation(); onDelete() }}
          className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
          title="Delete folder"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-gray-900 dark:text-white truncate" title={folder.name}>{folder.name}</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">{bookCount} {bookCount === 1 ? 'book' : 'books'}</p>
      </div>
    </div>
  )
}

function BookCard({ book, onDelete, onClick, onMoveToFolder, folders }: {
  book: Book
  onDelete: () => void
  onClick: () => void
  onMoveToFolder: (folderId: string | undefined) => void
  folders: FolderType[]
}) {
  const [showMoveMenu, setShowMoveMenu] = useState(false)

  return (
    <div
      className="group relative bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-xl transition-all cursor-pointer"
      onClick={onClick}
    >
      <div className="aspect-[3/4] bg-gradient-to-br from-blue-500 to-purple-600 rounded-t-xl relative overflow-hidden">
        {book.coverImage ? (
          <img src={book.coverImage} alt={book.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center p-4">
            <BookOpen className="w-16 h-16 text-white/70" />
          </div>
        )}
        <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="relative">
            <button
              onClick={(e) => { e.stopPropagation(); setShowMoveMenu(!showMoveMenu) }}
              className="p-2 bg-blue-500 text-white rounded-full hover:bg-blue-600"
              title="Move to folder"
            >
              <FolderInput className="w-4 h-4" />
            </button>
            {showMoveMenu && (
              <div className="absolute right-0 top-10 bg-white dark:bg-gray-700 rounded-lg shadow-lg z-10 min-w-[150px] py-1" onClick={e => e.stopPropagation()}>
                {book.folderId && (
                  <button
                    onClick={() => { onMoveToFolder(undefined); setShowMoveMenu(false) }}
                    className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600"
                  >
                    Remove from folder
                  </button>
                )}
                {folders.map(folder => (
                  <button
                    key={folder.id}
                    onClick={() => { onMoveToFolder(folder.id); setShowMoveMenu(false) }}
                    className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600 flex items-center gap-2"
                  >
                    <Folder className="w-4 h-4" style={{ color: folder.color }} />
                    {folder.name}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete() }}
            className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600"
            title="Delete book"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-gray-900 dark:text-white truncate" title={book.title}>{book.title}</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{book.author}</p>
        <div className="mt-2 flex items-center justify-between text-xs text-gray-400">
          <span>{book.totalWords.toLocaleString()} words</span>
          <span>{book.lastOpenedAt ? 'In Progress' : 'Not Started'}</span>
        </div>
      </div>
    </div>
  )
}

function CreateFolderModal({ onClose, onCreate }: { onClose: () => void; onCreate: (name: string, color: string) => void }) {
  const [name, setName] = useState('')
  const [color, setColor] = useState(FOLDER_COLORS[0])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (name.trim()) {
      onCreate(name.trim(), color)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Create Folder</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Folder Name</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              placeholder="My Folder"
              autoFocus
            />
          </div>
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Color</label>
            <div className="flex gap-2">
              {FOLDER_COLORS.map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-8 h-8 rounded-full ${color === c ? 'ring-2 ring-offset-2 ring-gray-400' : ''}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
          <div className="flex gap-3 justify-end">
            <button type="button" onClick={onClose} className="px-4 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
              Cancel
            </button>
            <button type="submit" disabled={!name.trim()} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50">
              Create
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function LibraryPage() {
  const navigate = useNavigate()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [books, setBooks] = useState<Book[]>([])
  const [folders, setFolders] = useState<FolderType[]>([])
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isImporting, setIsImporting] = useState(false)
  const [showCreateFolder, setShowCreateFolder] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = () => {
    const loadedBooks = storage.getBooks()
    loadedBooks.sort((a, b) => {
      if (a.lastOpenedAt && b.lastOpenedAt) return new Date(b.lastOpenedAt).getTime() - new Date(a.lastOpenedAt).getTime()
      if (a.lastOpenedAt) return -1
      if (b.lastOpenedAt) return 1
      return new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime()
    })
    setBooks(loadedBooks)
    setFolders(storage.getFolders())
    setIsLoading(false)
  }

  const handleImport = () => {
    fileInputRef.current?.click()
  }

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    setIsImporting(true)
    const failedFiles: string[] = []

    for (const file of Array.from(files)) {
      try {
        const { book } = await parseEpubFile(file)
        const newBook: Book = {
          ...book,
          id: crypto.randomUUID(),
          addedAt: new Date().toISOString(),
          folderId: currentFolderId || undefined
        }
        storage.saveBook(newBook)
      } catch (error) {
        console.error(`Failed to import ${file.name}:`, error)
        failedFiles.push(file.name)
      }
    }

    loadData()
    setIsImporting(false)
    if (fileInputRef.current) fileInputRef.current.value = ''

    if (failedFiles.length > 0) {
      alert(`Failed to import ${failedFiles.length} file(s):\n${failedFiles.join('\n')}`)
    }
  }

  const handleDelete = (bookId: string, title: string) => {
    if (window.confirm(`Are you sure you want to delete "${title}"?`)) {
      storage.deleteBook(bookId)
      loadData()
    }
  }

  const handleDeleteFolder = (folderId: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete folder "${name}"? Books inside will be moved to the library.`)) {
      storage.deleteFolder(folderId)
      if (currentFolderId === folderId) {
        setCurrentFolderId(null)
      }
      loadData()
    }
  }

  const handleCreateFolder = (name: string, color: string) => {
    const folder: FolderType = {
      id: crypto.randomUUID(),
      name,
      color,
      createdAt: new Date().toISOString()
    }
    storage.saveFolder(folder)
    setShowCreateFolder(false)
    loadData()
  }

  const handleMoveToFolder = (bookId: string, folderId: string | undefined) => {
    storage.updateBookFolder(bookId, folderId)
    loadData()
  }

  const currentFolder = currentFolderId ? folders.find(f => f.id === currentFolderId) : null
  const displayedBooks = currentFolderId
    ? books.filter(b => b.folderId === currentFolderId)
    : books.filter(b => !b.folderId)
  const displayedFolders = currentFolderId ? [] : folders

  return (
    <div className="h-full flex flex-col bg-gray-50 dark:bg-gray-900">
      <input
        ref={fileInputRef}
        type="file"
        accept=".epub"
        multiple
        onChange={handleFileSelect}
        className="hidden"
      />

      {showCreateFolder && (
        <CreateFolderModal onClose={() => setShowCreateFolder(false)} onCreate={handleCreateFolder} />
      )}

      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-3">
          {currentFolder ? (
            <>
              <button onClick={() => setCurrentFolderId(null)} className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
                <ArrowLeft className="w-5 h-5" />
              </button>
              <Folder className="w-8 h-8" style={{ color: currentFolder.color }} />
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">{currentFolder.name}</h1>
            </>
          ) : (
            <>
              <BookOpen className="w-8 h-8 text-blue-600" />
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">Speed Reading Trainer</h1>
            </>
          )}
        </div>
        <div className="flex items-center gap-2">
          {!currentFolder && (
            <>
              <Link to="/stats" className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg" title="Statistics">
                <BarChart3 className="w-5 h-5" />
              </Link>
              <Link to="/settings" className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg" title="Settings">
                <Settings className="w-5 h-5" />
              </Link>
              <button
                onClick={() => setShowCreateFolder(true)}
                className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                title="New Folder"
              >
                <FolderPlus className="w-5 h-5" />
              </button>
            </>
          )}
          <button
            onClick={handleImport}
            disabled={isImporting}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            {isImporting ? 'Importing...' : 'Import'}
          </button>
        </div>
      </header>

      {/* Content */}
      {isLoading ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
        </div>
      ) : displayedFolders.length === 0 && displayedBooks.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
          <div className="w-24 h-24 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-6">
            <BookOpen className="w-12 h-12 text-gray-400" />
          </div>
          <h2 className="text-2xl font-semibold text-gray-700 dark:text-gray-200 mb-2">
            {currentFolder ? 'This folder is empty' : 'Your library is empty'}
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-md">
            {currentFolder ? 'Import a book or move books here from your library.' : 'Import an EPUB file to start speed reading training.'}
          </p>
          <button
            onClick={handleImport}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <Plus className="w-5 h-5" />
            Import {currentFolder ? 'a book' : 'your first book'}
          </button>
        </div>
      ) : (
        <main className="flex-1 overflow-auto p-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
            {displayedFolders.map(folder => (
              <FolderCard
                key={folder.id}
                folder={folder}
                onClick={() => setCurrentFolderId(folder.id)}
                onDelete={() => handleDeleteFolder(folder.id, folder.name)}
              />
            ))}
            {displayedBooks.map(book => (
              <BookCard
                key={book.id}
                book={book}
                folders={folders}
                onDelete={() => handleDelete(book.id, book.title)}
                onClick={() => navigate(`/read/${book.id}`)}
                onMoveToFolder={(folderId) => handleMoveToFolder(book.id, folderId)}
              />
            ))}
          </div>
        </main>
      )}
    </div>
  )
}
