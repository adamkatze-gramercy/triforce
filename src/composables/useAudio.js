import { ref, reactive } from 'vue'

export function useAudio() {
  const sounds = reactive({})
  const tenSecondWarningLoop = ref(null)

  const soundFiles = {
    'navigation': '/sfx/navigation.ogg',
    'shoot': '/sfx/shoot.ogg',
    'hit': '/sfx/hit.ogg',
    'miss': '/sfx/miss.ogg',
    'triforce': '/sfx/triforce.ogg',
    'tenSeconds': '/sfx/10-seconds.ogg',
    'gameOver': '/sfx/game-over.ogg',
    'countdownSequence': '/sfx/countdown-sequence-5sec.ogg',
    'startGame': '/sfx/start-game.mp3'
  }

  const initSounds = async () => {
    // Create audio objects for each sound
    Object.entries(soundFiles).forEach(([name, path]) => {
      sounds[name] = new Audio(path)
      sounds[name].preload = 'auto'
      sounds[name].volume = 1.0
    })
  }

  const playSound = (name) => {
    if (sounds[name]) {
      sounds[name].currentTime = 0
      sounds[name].play().catch(e => {
        console.warn('Sound play failed:', name, e)
      })
    } else {
      console.warn('Sound not found:', name)
    }
  }

  const stopAllSounds = () => {
    Object.values(sounds).forEach(sound => {
      sound.pause()
      sound.currentTime = 0
    })
    clearInterval(tenSecondWarningLoop.value)
    tenSecondWarningLoop.value = null
  }

  const startTenSecondWarningLoop = (getCurrentScreen) => {
    if (tenSecondWarningLoop.value) return // Already looping
    if (getCurrentScreen() !== 'game') return // Only play during gameplay
    
    playSound('tenSeconds')
    tenSecondWarningLoop.value = setInterval(() => {
      if (getCurrentScreen() === 'game') {
        playSound('tenSeconds')
      } else {
        clearInterval(tenSecondWarningLoop.value)
        tenSecondWarningLoop.value = null
      }
    }, 3000) // Loop every 3 seconds
  }

  return {
    sounds,
    initSounds,
    playSound,
    stopAllSounds,
    startTenSecondWarningLoop
  }
}