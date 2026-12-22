const SOUNDS = {
  ticket: '/media/audio/ticket.mp3',
  train: '/media/audio/train.mp3',
  chime: '/media/audio/chime.mp3',
}
const listeners = new Set()
const cache = {}

export const audio = {
  isEnabled() {
    return typeof localStorage !== 'undefined' && localStorage.getItem('sound') === 'on'
  },
  setEnabled(on) {
    localStorage.setItem('sound', on ? 'on' : 'off')
    listeners.forEach((fn) => fn(on))
  },
  subscribe(fn) {
    listeners.add(fn)
    return () => listeners.delete(fn)
  },
  play(name, { volume = 0.5 } = {}) {
    if (!this.isEnabled() || !SOUNDS[name] || typeof Audio === 'undefined') return false
    const a = (cache[name] ||= new Audio(SOUNDS[name]))
    a.volume = volume
    a.currentTime = 0
    a.play()?.catch?.(() => {})
    return true
  },
}
