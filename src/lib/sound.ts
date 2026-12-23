/** Plays a sound at a volume from 0 to 100. */
export function playSound(src: string, volume: number, loop = false): HTMLAudioElement {
  const audio = new Audio(src)
  audio.volume = volume / 100
  audio.loop = loop
  // OBS allows autoplay; a normal browser tab may block it until the page is clicked.
  audio.play().catch(() => {})
  return audio
}
