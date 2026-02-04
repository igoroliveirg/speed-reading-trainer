import { Routes, Route } from 'react-router-dom'
import { SettingsProvider } from './context/SettingsContext'
import LibraryPage from './pages/LibraryPage'
import ReaderPage from './pages/ReaderPage'
import StatsPage from './pages/StatsPage'
import SettingsPage from './pages/SettingsPage'

function App() {
  return (
    <SettingsProvider>
      <div className="h-full w-full flex flex-col">
        <Routes>
          <Route path="/" element={<LibraryPage />} />
          <Route path="/read/:bookId" element={<ReaderPage />} />
          <Route path="/stats" element={<StatsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </div>
    </SettingsProvider>
  )
}

export default App
