import { Play, Pause, SkipBack, SkipForward, Minus, Plus } from 'lucide-react'

interface ReaderControlsProps {
  isPlaying: boolean
  wpm: number
  progress: number
  currentIndex: number
  totalWords: number
  onTogglePlay: () => void
  onWpmChange: (wpm: number) => void
  onSkipBack: () => void
  onSkipForward: () => void
}

export function ReaderControls({
  isPlaying,
  wpm,
  progress,
  currentIndex,
  totalWords,
  onTogglePlay,
  onWpmChange,
  onSkipBack,
  onSkipForward
}: ReaderControlsProps) {
  return (
    <div className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-4">
      {/* Progress bar */}
      <div className="mb-4">
        <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-600 transition-all duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
          <span>Word {currentIndex + 1}</span>
          <span>{totalWords.toLocaleString()} total</span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-4">
        <button onClick={onSkipBack} className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg" title="Skip back (←)">
          <SkipBack className="w-5 h-5" />
        </button>

        <button onClick={onTogglePlay} className="p-4 bg-blue-600 text-white rounded-full hover:bg-blue-700" title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}>
          {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
        </button>

        <button onClick={onSkipForward} className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg" title="Skip forward (→)">
          <SkipForward className="w-5 h-5" />
        </button>
      </div>

      {/* WPM control */}
      <div className="flex items-center justify-center gap-4 mt-4">
        <button onClick={() => onWpmChange(Math.max(100, wpm - 100))} className="p-1 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded" title="Decrease WPM (↓)">
          <Minus className="w-4 h-4" />
        </button>
        <div className="text-center min-w-[100px]">
          <span className="text-2xl font-bold text-gray-900 dark:text-white">{wpm}</span>
          <span className="text-sm text-gray-500 dark:text-gray-400 ml-1">WPM</span>
        </div>
        <button onClick={() => onWpmChange(Math.min(1500, wpm + 100))} className="p-1 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded" title="Increase WPM (↑)">
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Keyboard hints */}
      <div className="text-center text-xs text-gray-400 mt-4">
        <span className="inline-block px-2 py-0.5 bg-gray-100 dark:bg-gray-700 rounded mx-1">Space</span> play/pause
        <span className="inline-block px-2 py-0.5 bg-gray-100 dark:bg-gray-700 rounded mx-1 ml-3">↑↓</span> adjust WPM
        <span className="inline-block px-2 py-0.5 bg-gray-100 dark:bg-gray-700 rounded mx-1 ml-3">←→</span> skip words
      </div>
    </div>
  )
}
