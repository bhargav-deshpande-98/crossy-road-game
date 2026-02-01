// Web Audio API sound effects — Chicken / crossy road theme

let audioContext: AudioContext | null = null

function getAudioContext(): AudioContext {
  if (!audioContext) {
    audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
  }
  return audioContext
}

function playTone(
  frequency: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume: number = 0.3
) {
  try {
    const ctx = getAudioContext()

    if (ctx.state === 'suspended') {
      ctx.resume()
    }

    const oscillator = ctx.createOscillator()
    const gainNode = ctx.createGain()

    oscillator.type = type
    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime)

    gainNode.gain.setValueAtTime(volume, ctx.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration)

    oscillator.connect(gainNode)
    gainNode.connect(ctx.destination)

    oscillator.start(ctx.currentTime)
    oscillator.stop(ctx.currentTime + duration)
  } catch {
    // Audio not available, silently fail
  }
}

// Chicken hop — short bouncy chirp
export function playHopSound() {
  playTone(600, 0.04, 'triangle', 0.1)
  setTimeout(() => playTone(750, 0.03, 'triangle', 0.07), 20)
}

// Collect a coin — bright sparkle ding
export function playCoinSound() {
  playTone(1200, 0.06, 'sine', 0.12)
  setTimeout(() => playTone(1500, 0.05, 'sine', 0.08), 30)
}

// Score milestone — ascending happy chirps
export function playScoreSound() {
  playTone(500, 0.05, 'triangle', 0.1)
  setTimeout(() => playTone(650, 0.05, 'triangle', 0.09), 30)
  setTimeout(() => playTone(800, 0.04, 'triangle', 0.07), 60)
}

// Funny chicken death — panicked clucking descending into a squawk
export function playDeathSound() {
  try {
    const ctx = getAudioContext()
    if (ctx.state === 'suspended') ctx.resume()

    // Panicked "bawk" — rapid frequency wobble on a square wave
    const bawk1 = ctx.createOscillator()
    const gain1 = ctx.createGain()
    bawk1.type = 'square'
    bawk1.frequency.setValueAtTime(800, ctx.currentTime)
    bawk1.frequency.setValueAtTime(500, ctx.currentTime + 0.03)
    bawk1.frequency.setValueAtTime(900, ctx.currentTime + 0.06)
    bawk1.frequency.setValueAtTime(400, ctx.currentTime + 0.09)
    gain1.gain.setValueAtTime(0.15, ctx.currentTime)
    gain1.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.12)
    bawk1.connect(gain1)
    gain1.connect(ctx.destination)
    bawk1.start(ctx.currentTime)
    bawk1.stop(ctx.currentTime + 0.12)

    // Second cluck — higher pitched wobble
    const bawk2 = ctx.createOscillator()
    const gain2 = ctx.createGain()
    bawk2.type = 'square'
    bawk2.frequency.setValueAtTime(950, ctx.currentTime + 0.1)
    bawk2.frequency.setValueAtTime(550, ctx.currentTime + 0.13)
    bawk2.frequency.setValueAtTime(1000, ctx.currentTime + 0.16)
    bawk2.frequency.setValueAtTime(450, ctx.currentTime + 0.19)
    gain2.gain.setValueAtTime(0.01, ctx.currentTime)
    gain2.gain.setValueAtTime(0.12, ctx.currentTime + 0.1)
    gain2.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.22)
    bawk2.connect(gain2)
    gain2.connect(ctx.destination)
    bawk2.start(ctx.currentTime)
    bawk2.stop(ctx.currentTime + 0.22)

    // Final descending squawk — the funny dying part
    const squawk = ctx.createOscillator()
    const gain3 = ctx.createGain()
    squawk.type = 'sawtooth'
    squawk.frequency.setValueAtTime(700, ctx.currentTime + 0.2)
    squawk.frequency.exponentialRampToValueAtTime(120, ctx.currentTime + 0.55)
    gain3.gain.setValueAtTime(0.01, ctx.currentTime)
    gain3.gain.setValueAtTime(0.18, ctx.currentTime + 0.2)
    gain3.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.55)
    squawk.connect(gain3)
    gain3.connect(ctx.destination)
    squawk.start(ctx.currentTime)
    squawk.stop(ctx.currentTime + 0.55)

    // Feather poof — noise-like burst at the end
    setTimeout(() => {
      playTone(200, 0.08, 'triangle', 0.06)
      playTone(350, 0.06, 'sine', 0.05)
    }, 250)
  } catch {
    // Audio not available
  }
}

// Splash sound for water death
export function playSplashSound() {
  try {
    const ctx = getAudioContext()
    if (ctx.state === 'suspended') ctx.resume()

    // Quick descending "sploosh"
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(400, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.15)
    gain.gain.setValueAtTime(0.15, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.18)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(ctx.currentTime)
    osc.stop(ctx.currentTime + 0.18)

    // Bubble after splash
    setTimeout(() => {
      playTone(300, 0.04, 'sine', 0.06)
      setTimeout(() => playTone(350, 0.03, 'sine', 0.04), 30)
    }, 100)
  } catch {
    // Audio not available
  }
}

// Eagle screech
export function playEagleSound() {
  try {
    const ctx = getAudioContext()
    if (ctx.state === 'suspended') ctx.resume()

    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(1200, ctx.currentTime)
    osc.frequency.setValueAtTime(800, ctx.currentTime + 0.05)
    osc.frequency.setValueAtTime(1400, ctx.currentTime + 0.1)
    osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.25)
    gain.gain.setValueAtTime(0.1, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(ctx.currentTime)
    osc.stop(ctx.currentTime + 0.25)
  } catch {
    // Audio not available
  }
}

// Car/train hit — impact thud
export function playHitSound() {
  playTone(100, 0.12, 'square', 0.18)
  setTimeout(() => playTone(70, 0.1, 'sawtooth', 0.12), 40)
}

// Resume audio context on user interaction (required by browsers)
export function initAudio() {
  try {
    const ctx = getAudioContext()
    if (ctx.state === 'suspended') {
      ctx.resume()
    }
  } catch {
    // Audio not available
  }
}
