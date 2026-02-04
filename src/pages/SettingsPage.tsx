import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useSettings } from '../context/SettingsContext'

export default function SettingsPage() {
  const { settings, updateSettings } = useSettings()

  return (
    <div className="h-full flex flex-col bg-gray-50 dark:bg-gray-900">
      <header className="flex items-center gap-4 px-6 py-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <Link to="/" className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">Settings</h1>
      </header>

      <main className="flex-1 overflow-auto p-6">
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Display Settings */}
          <section className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Display</h2>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Font Size: {settings.fontSize}px
              </label>
              <input type="range" min="24" max="72" value={settings.fontSize} onChange={e => updateSettings({ fontSize: parseInt(e.target.value) })} className="w-full" />
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Font Family</label>
              <select value={settings.fontFamily} onChange={e => updateSettings({ fontFamily: e.target.value })} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white">
                <option value="Georgia, serif">Georgia (Serif)</option>
                <option value="-apple-system, sans-serif">System (Sans-serif)</option>
                <option value="'Courier New', monospace">Courier (Monospace)</option>
              </select>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Theme</label>
              <select value={settings.theme} onChange={e => updateSettings({ theme: e.target.value as 'light' | 'dark' | 'system' })} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white">
                <option value="system">System</option>
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-gray-700 dark:text-gray-300">Show Focal Point</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">Highlight the optimal recognition point</div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" checked={settings.showFocalPoint} onChange={e => updateSettings({ showFocalPoint: e.target.checked })} className="sr-only peer" />
                <div className="w-11 h-6 bg-gray-200 rounded-full peer dark:bg-gray-600 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </section>

          {/* Reading Settings */}
          <section className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Reading</h2>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Default Speed: {settings.defaultWpm} WPM
              </label>
              <input type="range" min="100" max="1000" step="25" value={settings.defaultWpm} onChange={e => updateSettings({ defaultWpm: parseInt(e.target.value) })} className="w-full" />
            </div>

            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="text-sm font-medium text-gray-700 dark:text-gray-300">Pause on Punctuation</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">Extra pause after sentences</div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" checked={settings.pauseOnPunctuation} onChange={e => updateSettings({ pauseOnPunctuation: e.target.checked })} className="sr-only peer" />
                <div className="w-11 h-6 bg-gray-200 rounded-full peer dark:bg-gray-600 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            {settings.pauseOnPunctuation && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Punctuation Delay: {settings.punctuationDelay}ms
                </label>
                <input type="range" min="50" max="500" step="25" value={settings.punctuationDelay} onChange={e => updateSettings({ punctuationDelay: parseInt(e.target.value) })} className="w-full" />
              </div>
            )}
          </section>

          {/* Color Settings */}
          <section className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Colors</h2>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Text</label>
                <input type="color" value={settings.textColor} onChange={e => updateSettings({ textColor: e.target.value })} className="w-full h-10 rounded cursor-pointer" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Background</label>
                <input type="color" value={settings.backgroundColor} onChange={e => updateSettings({ backgroundColor: e.target.value })} className="w-full h-10 rounded cursor-pointer" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Focal Point</label>
                <input type="color" value={settings.focalPointColor} onChange={e => updateSettings({ focalPointColor: e.target.value })} className="w-full h-10 rounded cursor-pointer" />
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}
