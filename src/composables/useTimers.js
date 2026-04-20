import { ref, reactive } from 'vue'

export function useTimers() {
  const timers = reactive({
    gameTimer: null,
    spawnTimer: null,
    animationTimer: null,
    instructionTimer: null,
    countdownTimer: null,
    typewriterTimer: null
  })

  const cleanupTimers = () => {
    Object.keys(timers).forEach(key => {
      if (timers[key]) {
        if (key.includes('Timer')) {
          clearInterval(timers[key])
        } else {
          clearTimeout(timers[key])
        }
        timers[key] = null
      }
    })
  }

  const setGameTimer = (callback, interval = 100) => {
    cleanupTimer('gameTimer')
    timers.gameTimer = setInterval(callback, interval)
    return timers.gameTimer
  }

  const setSpawnTimer = (callback, interval = 2000) => {
    cleanupTimer('spawnTimer')
    timers.spawnTimer = setInterval(callback, interval)
    return timers.spawnTimer
  }

  const setAnimationTimer = (callback, interval = 16) => {
    cleanupTimer('animationTimer')
    timers.animationTimer = setInterval(callback, interval)
    return timers.animationTimer
  }

  const setInstructionTimer = (callback, delay = 5000) => {
    cleanupTimer('instructionTimer')
    timers.instructionTimer = setTimeout(callback, delay)
    return timers.instructionTimer
  }

  const setCountdownTimer = (callback, interval = 1000) => {
    cleanupTimer('countdownTimer')
    timers.countdownTimer = setInterval(callback, interval)
    return timers.countdownTimer
  }

  const setTypewriterTimer = (callback, delay = 50) => {
    cleanupTimer('typewriterTimer')
    timers.typewriterTimer = setTimeout(callback, delay)
    return timers.typewriterTimer
  }

  const cleanupTimer = (timerName) => {
    if (timers[timerName]) {
      if (timerName.includes('Timer') && timerName !== 'instructionTimer' && timerName !== 'typewriterTimer') {
        clearInterval(timers[timerName])
      } else {
        clearTimeout(timers[timerName])
      }
      timers[timerName] = null
    }
  }

  const isTimerActive = (timerName) => {
    return timers[timerName] !== null
  }

  return {
    timers,
    cleanupTimers,
    setGameTimer,
    setSpawnTimer,
    setAnimationTimer,
    setInstructionTimer,
    setCountdownTimer,
    setTypewriterTimer,
    cleanupTimer,
    isTimerActive
  }
}