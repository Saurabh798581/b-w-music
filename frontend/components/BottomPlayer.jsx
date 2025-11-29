import { usePlayer } from './PlayerContext'

export default function BottomPlayer() {
  const { current, playing, play, pause, next, prev, seekTo, setVolume, position, duration } = usePlayer()

  const pct = duration ? Math.min(100, Math.round((position / duration) * 100)) : 0

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-gradient-to-r from-black to-gray-900 border-t border-gray-800 p-3 z-40">
      <div className="max-w-6xl mx-auto flex items-center gap-4">
        <div className="flex items-center gap-3 w-48">
          <div className="w-12 h-12 bg-gray-800 rounded-md flex items-center justify-center overflow-hidden">
            {current?.cover ? <img src={current.cover} alt="cover" className="w-full h-full object-cover" /> : null}
          </div>
          <div className="truncate">
            <div className="font-semibold truncate">{current?.title || '—'}</div>
            <div className="text-xs text-gray-400 truncate">{current?.artist || ''}</div>
          </div>
        </div>

        <div className="flex-1 flex flex-col items-center px-4">
          <div className="flex items-center gap-6 mb-1">
            <button onClick={prev} className="text-white">⏮️</button>
            {!playing ? (
              <button onClick={play} className="text-white text-2xl">▶️</button>
            ) : (
              <button onClick={pause} className="text-white text-2xl">⏸️</button>
            )}
            <button onClick={next} className="text-white">⏭️</button>
          </div>
          <div className="w-full max-w-2xl">
            <div className="w-full h-1 bg-gray-700 rounded-full">
              <div className="h-1 bg-gradient-to-r from-[#00D4FF] to-[#7B61FF] rounded-full" style={{ width: `${pct}%` }} />
            </div>
            <div className="w-full max-w-2xl flex justify-between text-xs text-gray-500 mt-1">
              <span>{formatTime(position)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 w-48 justify-end">
          <input type="range" min="0" max="100" value={Math.round((position / Math.max(1, duration)) * 100)} onChange={e => seekTo((e.target.value/100) * duration)} className="w-32" />
          <input type="range" min="0" max="100" defaultValue="80" onChange={e => setVolume(e.target.value/100)} className="w-24" />
        </div>
      </div>
    </div>
  )
}

function formatTime(sec) {
  if (!sec || isNaN(sec)) return '0:00'
  const s = Math.floor(sec % 60).toString().padStart(2, '0')
  const m = Math.floor(sec / 60)
  return `${m}:${s}`
}
