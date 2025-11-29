import BottomPlayer from './BottomPlayer'
import { PlayerProvider } from './PlayerContext'

export default function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-black text-white">
      <header className="bg-black/80 border-b border-gray-800 p-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-[#00D4FF] to-[#7B61FF] rounded-full flex items-center justify-center text-black font-bold">B&amp;W</div>
            <div className="text-lg font-semibold">Black &amp; White Music</div>
          </div>
          <nav className="text-sm text-gray-300">
            <a className="mr-4 hover:text-white" href="#">Browse</a>
            <a className="mr-4 hover:text-white" href="#">Search</a>
            <a className="hover:text-white" href="#">Your Library</a>
          </nav>
        </div>
      </header>

      <div className="flex-1">
        <PlayerProvider>
          {children}
          <BottomPlayer />
        </PlayerProvider>
      </div>
    </div>
  )
}
