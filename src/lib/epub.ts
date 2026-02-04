import ePub, { Book as EpubBook } from 'epubjs'
import type { Book, Chapter } from '../types'

function tokenizeText(text: string): string[] {
  return text.split(/\s+/).filter(word => word.length > 0)
}

export async function parseEpubFile(file: File): Promise<{ book: Omit<Book, 'id' | 'addedAt'>, getChapterWords: (chapterId: string) => Promise<string[]> }> {
  const arrayBuffer = await file.arrayBuffer()
  const epub = ePub(arrayBuffer)

  await epub.ready

  const metadata = await epub.loaded.metadata
  const navigation = await epub.loaded.navigation

  // Get cover
  let coverImage: string | undefined
  try {
    const coverUrl = await epub.coverUrl()
    if (coverUrl) {
      const response = await fetch(coverUrl)
      const blob = await response.blob()
      coverImage = await new Promise<string>((resolve) => {
        const reader = new FileReader()
        reader.onloadend = () => resolve(reader.result as string)
        reader.readAsDataURL(blob)
      })
    }
  } catch {
    // Cover extraction failed
  }

  // Build chapters from spine
  const spine = epub.spine as unknown as { items: Array<{ href: string; index: number }> }
  const chapters: Chapter[] = []
  let totalWords = 0

  for (let i = 0; i < spine.items.length; i++) {
    const item = spine.items[i]
    const navItem = navigation.toc.find(t => t.href.includes(item.href))

    // Get word count for chapter
    let wordCount = 0
    try {
      const section = epub.section(item.href)
      if (section) {
        const contents = await section.load(epub.load.bind(epub)) as Document
        const text = contents.body?.textContent || ''
        wordCount = tokenizeText(text).length
      }
    } catch {
      wordCount = 0
    }

    if (wordCount > 0) {
      chapters.push({
        id: item.href,
        title: navItem?.label || `Chapter ${i + 1}`,
        order: i,
        wordCount,
        href: item.href
      })
      totalWords += wordCount
    }
  }

  // Store epub for later use
  const epubData = await new Promise<string>((resolve) => {
    const reader = new FileReader()
    reader.onloadend = () => resolve(reader.result as string)
    reader.readAsDataURL(file)
  })

  const getChapterWords = async (chapterId: string): Promise<string[]> => {
    const section = epub.section(chapterId)
    if (!section) return []

    const contents = await section.load(epub.load.bind(epub)) as Document
    const text = contents.body?.textContent || ''
    return tokenizeText(text)
  }

  return {
    book: {
      title: metadata.title || file.name.replace('.epub', ''),
      author: metadata.creator || 'Unknown Author',
      coverImage,
      chapters,
      totalWords,
      epubData
    },
    getChapterWords
  }
}

export async function loadEpubFromData(epubData: string): Promise<EpubBook> {
  // Convert base64 data URL to array buffer
  const base64 = epubData.split(',')[1]
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }

  const epub = ePub(bytes.buffer)
  await epub.ready
  return epub
}

export async function getChapterContent(epubData: string, chapterId: string): Promise<string[]> {
  const epub = await loadEpubFromData(epubData)
  const section = epub.section(chapterId)
  if (!section) return []

  const contents = await section.load(epub.load.bind(epub)) as Document
  const text = contents.body?.textContent || ''
  return tokenizeText(text)
}
