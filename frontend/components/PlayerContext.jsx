import React, { createContext, useContext, useEffect, useRef, useState } from 'react'

const PlayerContext = createContext()

export function PlayerProvider({ children }) {
  const audioRef = useRef(null)
  const [queue, setQueue] = useState([])
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [volume, setVolumeState] = useState(0.8)
  const [position, setPosition] = useState(0)
  const [duration, setDuration] = useState(0)

  useEffect(() => {
    const a = audioRef.current = new Audio()
    a.volume = volume
    const onTime = () => setPosition(a.currentTime)
    const onDur = () => setDuration(a.duration || 0)
    const onEnd = () => next()
    a.addEventListener('timeupdate', onTime)
    a.addEventListener('durationchange', onDur)
    a.addEventListener('ended', onEnd)
    return () => {
      a.removeEventListener('timeupdate', onTime)
      a.removeEventListener('durationchange', onDur)
      a.removeEventListener('ended', onEnd)
      a.pause()
      audioRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume
  }, [volume])

  useEffect(() => {
    // load current when queue or index changes
    const track = queue[index]
    if (!track || !audioRef.current) return
    audioRef.current.src = track.url || track.streamUrl || ''
    audioRef.current.play().then(() => setPlaying(true)).catch(() => setPlaying(false))
  }, [index, queue])

  function play() {
    if (!audioRef.current) return
    audioRef.current.play()
    setPlaying(true)
  }
  function pause() {
    if (!audioRef.current) return
    audioRef.current.pause()
    setPlaying(false)
  }
  function next() {
    if (index + 1 < queue.length) setIndex(i => i + 1)
    else {
      // stop at end
      pause()
      audioRef.current.currentTime = 0
    }
  }
  function prev() {
    if (audioRef.current.currentTime > 3) {
      audioRef.current.currentTime = 0
      return
    }
    if (index > 0) setIndex(i => i - 1)
  }
  function seekTo(time) {
    if (!audioRef.current) return
    audioRef.current.currentTime = time
    setPosition(time)
  }
  function setVolume(v) {
    setVolumeState(v)
  }
  function playTrackList(list, start = 0) {
    setQueue(list)
    setIndex(start)
  }

  const current = queue[index]

  return (
    <PlayerContext.Provider value={{ audioRef, queue, index, current, playing, play, pause, next, prev, seekTo, setVolume, playTrackList, position, duration }}>
      {children}
    </PlayerContext.Provider>
  )
}

export function usePlayer() {
  return useContext(PlayerContext)
}
