<template>
  <div class="game-container">
    <!-- Loading Screen -->
    <div v-if="!assetsLoaded" class="loading-screen">
      <div class="loading-container">
        <div class="loading-title">LOADING TRIFORCE CHALLENGE</div>
        <div class="loading-text">Preloading assets...</div>
        <div class="loading-spinner"></div>
      </div>
    </div>
    
    <!-- Holding/Rules Screen -->
    <div v-if="currentScreen === 'holding' && assetsLoaded" class="holding-screen">
      <div v-if="currentTeam" class="team-display">Team: {{ currentTeam }}</div>
      <div class="logo-bounce"><img src="/triforce-holding.png"></div>
      <div class="holding-text">You want a piece of me? (TRI It)</div>
      <!-- <div class="tap-to-start">TAP ANY BUTTON TO START</div> -->
      <div class="connection-status">
        <span v-if="!socket.isConnected.value" class="error">⚠ Disconnected from server</span>
        <span v-else class="connected">✓ Connected</span>
      </div>
      
      <!-- Settings Saved Notification -->
      <div v-if="showSettingsSaved" class="settings-saved-status">
        <span class="success">✓ Settings Saved Successfully</span>
      </div>
    </div>
    
    <!-- Instruction Screen 1 -->
    <div v-if="currentScreen === 'instructions' && assetsLoaded" class="instruction-screen">
      <div class="instruction-text">
          <ul>
              <li 
                v-for="(instruction, index) in instructions" 
                :key="index"
                v-show="visibleInstructions > index"
                :class="{ 'typing': currentTypingIndex === index }"
              >
                {{ currentTypingIndex === index ? displayedText : instruction }}
              </li>
          </ul>
      </div>
      <div class="tap-to-start">TAP ANY BUTTON TO CONTINUE</div>
      <div class="connection-status">
        <span v-if="!socket.isConnected.value" class="error">⚠ Disconnected from server</span>
        <span v-else class="connected">✓ Connected</span>
      </div>
      
      <!-- Settings Saved Notification -->
      <div v-if="showSettingsSaved" class="settings-saved-status">
        <span class="success">✓ Settings Saved Successfully</span>
      </div>
    </div>
    
    <!-- Instruction Screen 2 -->
    <div v-if="currentScreen === 'instructions-1' && assetsLoaded" class="instruction-screen-2">
      <div class="connection-status">
        <span v-if="!socket.isConnected.value" class="error">⚠ Disconnected from server</span>
        <span v-else class="connected">✓ Connected</span>
      </div>
      
      <!-- Settings Saved Notification -->
      <div v-if="showSettingsSaved" class="settings-saved-status">
        <span class="success">✓ Settings Saved Successfully</span>
      </div>
    </div>
    
    <!-- Countdown Screen -->
    <div v-if="currentScreen === 'countdown' && assetsLoaded" class="countdown-screen">
      <div class="countdown-overlay">
        <div v-if="countdownValue > 0" class="countdown-content">
          <div class="countdown-number">{{ countdownValue }}</div>
          <div v-if="countdownValue <= 3" class="countdown-subtitle">GET READY!</div>
        </div>
        <div v-else class="countdown-activate">ACTIVATE</div>
      </div>
    </div>
    
    <!-- Game Screen -->
    <div v-if="currentScreen === 'game' && assetsLoaded" class="game-screen" :style="{ backgroundImage: `url('${getCurrentBackgroundUrl()}')` }">
      <!-- Red warning glow for last 10 seconds -->
      <div v-if="showRedGlow" class="red-warning-glow"></div>
      <div class="game-ui">
        <!-- Score Overlay -->
        <div class="score-overlay">
          <div class="score-section">
            <div class="target-scores">
              <div class="target-score-item">
                <span class="score-count">{{ targetsHit.yellow }}</span>
              </div>
              <div class="target-score-item">
                <span class="score-count">{{ targetsHit.blue }}</span>
              </div>
              <div class="target-score-item">
                <span class="score-count">{{ targetsHit.purple }}</span>
              </div>
            </div>
            <div class="triforce-score">
              <span class="score-count">{{ triforceCompletions }}</span>
            </div>
          </div>
          <div class="timer">{{ Math.ceil(timeRemaining / 1000) }}:{{ String(Math.floor((timeRemaining % 1000) / 10)).padStart(2, '0') }}</div>
        </div>
        
        <!-- Team Name Display -->
        <div v-if="currentTeam" class="team-display-center">
          <div class="team-label">TEAM</div>
          <div class="team-name">{{ currentTeam }}</div>
        </div>
        
        <!-- Floating Targets -->
        <div 
          v-for="circle in activeCircles" 
          :key="circle.id"
          class="floating-target"
          :class="{ 'debug-hit': debugMode && debugHitCircles.has(circle.id) }"
          :style="{ 
            top: getCircleDisplayY(circle) + 'px', 
            left: circle.x + 'px'
          }"
        >
          <img :src="getTargetImage(circle.color)" :alt="circle.color + ' target'" class="target-image" />
        </div>

        
        <!-- Control Circles -->
        <div class="bottom-bar">
          <div class="control-circles">
            <div 
              class="control-icon-container" 
              style="position: absolute; bottom: 30px;"
              :style="{ left: (controlGroupPosition.x + 0) + 'px' }"
            >
              <img v-if="!lightBeams.yellow && !(debugMode && debugFrozen && debugActiveBeam === 'yellow')" src="/a-icon.png" alt="A Key" class="control-icon" />
              <div 
                class="light-beam"
                :class="{ active: lightBeams.yellow || (debugMode && debugFrozen && debugActiveBeam === 'yellow') }"
                style="color: #ffff00;"
              >
                <img 
                  v-if="lightBeams.yellow || (debugMode && debugFrozen && debugActiveBeam === 'yellow')"
                  src="/yellow-cell.png" 
                  alt="yellow cell" 
                  class="beam-top-cell"
                  onerror="this.style.background='yellow'; this.innerHTML='A-YEL'; this.style.color='black'; this.style.fontSize='8px';"
                />
              </div>
              <!-- Hit detection beam (for debugging) -->
              <div 
                v-if="debugMode" 
                class="hit-beam"
                :style="{ 
                  left: '-30px', 
                  bottom: '90px',
                  borderColor: '#ffff00'
                }"
              ></div>
            </div>
            <div 
              class="control-icon-container" 
              style="position: absolute; bottom: 30px;"
              :style="{ left: (controlGroupPosition.x + 100) + 'px' }"
            >
              <img v-if="!lightBeams.blue && !(debugMode && debugFrozen && debugActiveBeam === 'blue')" src="/s-icon.png" alt="S Key" class="control-icon" />
              <div 
                class="light-beam"
                :class="{ active: lightBeams.blue || (debugMode && debugFrozen && debugActiveBeam === 'blue') }"
                style="color: #00ffff;"
              >
                <img 
                  v-if="lightBeams.blue || (debugMode && debugFrozen && debugActiveBeam === 'blue')"
                  src="/blue-cell.png" 
                  alt="blue cell" 
                  class="beam-top-cell"
                  onerror="this.style.background='blue'; this.innerHTML='S-BLU'; this.style.color='white'; this.style.fontSize='8px';"
                />
              </div>
              <!-- Hit detection beam (for debugging) -->
              <div 
                v-if="debugMode" 
                class="hit-beam"
                :style="{ 
                  left: '-30px', 
                  bottom: '90px',
                  borderColor: '#00ffff'
                }"
              ></div>
            </div>
            <div 
              class="control-icon-container" 
              style="position: absolute; bottom: 30px;"
              :style="{ left: (controlGroupPosition.x + 200) + 'px' }"
            >
              <img v-if="!lightBeams.purple && !(debugMode && debugFrozen && debugActiveBeam === 'purple')" src="/d-icon.png" alt="D Key" class="control-icon" />
              <div 
                class="light-beam"
                :class="{ active: lightBeams.purple || (debugMode && debugFrozen && debugActiveBeam === 'purple') }"
                style="color: #ff00ff;"
              >
                <img 
                  v-if="lightBeams.purple || (debugMode && debugFrozen && debugActiveBeam === 'purple')"
                  src="/purple-cell.png" 
                  alt="purple cell" 
                  class="beam-top-cell"
                  onerror="this.style.background='purple'; this.innerHTML='D-PUR'; this.style.color='white'; this.style.fontSize='8px';"
                />
              </div>
              <!-- Hit detection beam (for debugging) -->
              <div 
                v-if="debugMode" 
                class="hit-beam"
                :style="{ 
                  left: '-30px', 
                  bottom: '90px',
                  borderColor: '#ff00ff'
                }"
              ></div>
            </div>
          </div>
        </div>
        
        <!-- Global SVG Definitions for Triforce Gradients -->
        <svg style="position: absolute; width: 0; height: 0;">
          <defs>
            <!-- Triforce Filter -->
            <filter id="triforceFilter" x="-0.000391006" y="-0.000391006" width="197.666" height="184.575" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
              <feFlood flood-opacity="0" result="BackgroundImageFix"/>
              <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
              <feOffset dy="8"/>
              <feGaussianBlur stdDeviation="14.05"/>
              <feComposite in2="hardAlpha" operator="out"/>
              <feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.7 0"/>
              <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_194_29412"/>
              <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_194_29412" result="shape"/>
            </filter>
            <!-- Yellow to Blue Gradient -->
            <linearGradient id="yellowBlueGrad" x1="41.8477" y1="126.037" x2="23.8998" y2="61.3687" gradientUnits="userSpaceOnUse">
              <stop stop-color="#FDCE60"/>
              <stop offset="0.964617" stop-color="#00B9F0"/>
            </linearGradient>
            <!-- Blue to Purple Gradient -->
            <linearGradient id="bluePurpleGrad" x1="154.105" y1="118.537" x2="170.168" y2="58.9859" gradientUnits="userSpaceOnUse">
              <stop offset="0.0697051" stop-color="#620185"/>
              <stop offset="1" stop-color="#00B9F0"/>
            </linearGradient>
            <!-- Purple to Yellow Gradient -->
            <linearGradient id="purpleYellowGrad" x1="59.472" y1="138.233" x2="140.918" y2="138.233" gradientUnits="userSpaceOnUse">
              <stop offset="0.363103" stop-color="#FDCE60"/>
              <stop offset="1" stop-color="#620185"/>
            </linearGradient>
          </defs>
        </svg>

        <!-- Multiple Triforce Chains Display -->
        <div 
          v-for="chain in triforceChains" 
          :key="chain.id"
          v-show="shouldShowTriforce(chain)"
          class="collected-chain"
          :class="{ 'triforce-completing': isTriforceCompleting(chain) }"
          :style="{ 
            left: chain.x + 'px', 
            top: chain.y + 'px' 
          }"
        >
          <!-- Unified Triforce Elements -->
          <div 
            v-for="color in ['yellow', 'blue', 'purple']" 
            :key="color"
            v-show="shouldShowElement(chain, color)"
            class="triforce-element"
            :class="{ glow: shouldGlow(chain, color) }"
            :style="getElementStyle(color)"
          >
            <img :src="getElementImage(chain, color)" :alt="color + ' element'" class="element-image" />
          </div>
          
          <!-- Triforce Connection Lines -->
          <svg v-if="chain.progress >= 1" class="triforce-svg" width="198" height="188" viewBox="0 0 198 188" fill="none">
            <g filter="url(#triforceFilter)">
              <!-- Yellow to Blue line (appears after hitting yellow, draws left to right) -->
              <line v-if="chain.progress >= 1" 
                    x1="41" y1="135" 
                    x2="98" y2="44" 
                    stroke="url(#yellowBlueGrad)" 
                    stroke-width="19.94" 
                    stroke-linecap="square" 
                    class="growing-gradient yellow-blue-line" />
              <!-- Blue to Purple line (appears after hitting blue, draws top to bottom-right) -->
              <line v-if="chain.progress >= 2" 
                    x1="98" y1="44" 
                    x2="154" y2="135" 
                    stroke="url(#bluePurpleGrad)" 
                    stroke-width="19.94" 
                    stroke-linecap="square" 
                    class="growing-gradient blue-purple-line" />
              <!-- Purple to Yellow line (appears after hitting purple, draws right to left) -->
              <line v-if="chain.progress >= 3" 
                    x1="154" y1="135" 
                    x2="41" y2="135" 
                    stroke="url(#purpleYellowGrad)" 
                    stroke-width="20.392" 
                    stroke-linecap="square" 
                    class="growing-gradient purple-yellow-line" />
            </g>
          </svg>
        </div>
      </div>
    </div>
    
    <!-- End Screen -->
    <div v-if="currentScreen === 'end' && assetsLoaded" class="end-screen">
      <div class="final-score-panel">
        <div class="final-score-header">FINAL SCORE</div>
        <div class="immune-response-text">Immune Response Received</div>
        <div class="divider-line"></div>
        <div class="team-section">
          <div class="team-label">TEAM</div>
          <div class="team-name">{{ currentTeam }}</div>
        </div>
        <div class="score-section">
          <div class="score-label">YOUR SCORE</div>
          <div class="score-value">{{ score }} pts</div>
        </div>
      </div>
      <div class="tap-instruction">TAP ANY BUTTON TO VIEW LEADERBOARD</div>
    </div>
    
    <!-- Leaderboard Screen -->
    <div v-if="currentScreen === 'leaderboard'" class="leaderboard-container">
      <LeaderboardView />
    </div>
    
  </div>
</template>

<script>
import { io } from 'socket.io-client'
import { gameDatabase } from '../utils/database.js'
import { useAudio } from '../composables/useAudio.js'
import { useTimers } from '../composables/useTimers.js'
import { useSocket } from '../services/socketService.js'
import { hitDetection } from '../utils/hitDetection.js'
import LeaderboardView from './LeaderboardView.vue'

export default {
  name: 'GameView',
  components: {
    LeaderboardView
  },
  setup() {
    const audio = useAudio()
    const timers = useTimers()
    const socket = useSocket()

    return {
      audio,
      timers,
      socket
    }
  },
  data() {
    const instanceId = Math.random().toString(36).substr(2, 9)
    
    return {
      instanceId, // Store instance ID for debugging
      currentScreen: 'holding',
      currentTeam: '',
      score: 0,
      timeRemaining: 60000,
      triforceChains: [], // Array of triforce instances
      triforceCompletions: 0,
      targetsHit: {
        yellow: 0,
        blue: 0,
        purple: 0
      },
      chainIdCounter: 0,
      activeCircles: [],
      lightBeams: {
        blue: false,
        yellow: false,
        purple: false
      },
      controlGroupPosition: {
        x: 0,
        direction: 1
      },
      countdownValue: 5,
      circleIdCounter: 0,
      debugMode: false,
      debugFrozen: false,
      debugActiveBeam: null,
      debugHitCircles: new Set(),
      gameSettings: {
        duration: 60000,
        circleTimeout: 3000,
        spawnRate: 1000
      },
      // Unified triforce element positions (relative to chain position)
      triforcePositions: {
        yellow: { top: 60, left: 0, hitOffsetX: 0, hitOffsetY: 80 },
        blue: { top: -40, left: 60, hitOffsetX: 60, hitOffsetY: 0 },
        purple: { top: 60, left: 120, hitOffsetX: 120, hitOffsetY: 80 }
      },
      // Typewriter effect data
      instructions: [
        'ACTIVATE IMMUNE CELLS TO TARGET TUMOR.',
        'HIT ALL 3 CELL TYPES TO SCORE.',
        'YOU HAVE 60 SECONDS.'
      ],
      visibleInstructions: 0,
      currentTypingIndex: -1,
      displayedText: '',
      tenSecondWarningPlayed: false,
      // Background system
      currentTumorLevel: 23,
      backgroundTransitioning: false,
      preloadedImages: {},
      assetsLoaded: false,
      // Animation system
      animationTick: 0,
      // Holding screen cycling
      isInHoldingCycle: false,
      holdingCycleTimer: null,
      holdingCycleTimeout: 60000, // 10 seconds for testing (change to 60000 for 1 minute)
      // Last 10 seconds warning glow
      showRedGlow: false,
      // Settings notification
      showSettingsSaved: false
    }
  },
  mounted() {
    document.addEventListener('keydown', this.handleKeyPress)
    window.addEventListener('storage', this.handleStorageChange)
    const urlParams = new URLSearchParams(window.location.search)
    this.debugMode = urlParams.has('debug')
    
    // Initialize all assets with preloading
    this.preloadAllAssets()
    
    
    // Connect to socket server using service
    this.socket.connect()
    
    this.socket.onGameStart((data) => {
      // Only process if we're in holding cycle or on regular holding screen
      if (this.isInHoldingCycle || this.currentScreen === 'holding') {
        this.stopHoldingCycle()
        this.currentTeam = data.teamName
        // Check if we should skip stats (immediate restart)
        if (data.skipStats) {
          // Go straight to instructions, skip the normal flow
          this.startInstructionFlow(true)
        } else {
          this.startInstructionFlow()
        }
      }
    })
    
    // Listen for end game requests from control panel
    this.socket.on('end-game', (data) => {
      if (this.currentScreen === 'game') {
        this.endGameFromControl()
      }
    })
    
    // Listen for game settings updates from admin panel
    this.socket.on('game-settings-updated', (settings) => {
      console.log('GameView received settings:', settings)
      this.updateGameSettings(settings)
    })
  },
  beforeUnmount() {
    document.removeEventListener('keydown', this.handleKeyPress)
    window.removeEventListener('storage', this.handleStorageChange)
    this.timers.cleanupTimers()
    this.stopHoldingCycle()
    if (this.audio && this.audio.stopAllSounds) {
      this.audio.stopAllSounds()
    }
    this.socket.disconnect()
  },
  methods: {
    startHoldingCycle() {
      console.log('Starting holding cycle')
      this.isInHoldingCycle = true
      this.currentScreen = 'holding'
      this.currentTeam = ''
      
      // Start the cycle: holding screen -> leaderboard -> repeat
      const cycleBetweenScreens = () => {
        if (this.currentScreen === 'holding') {
          console.log('Switching to leaderboard')
          this.currentScreen = 'leaderboard'
        } else {
          console.log('Switching to holding')
          this.currentScreen = 'holding'
        }
        
        // Continue the cycle
        this.holdingCycleTimer = setTimeout(cycleBetweenScreens, this.holdingCycleTimeout)
      }
      
      // Start first transition after the timeout
      this.holdingCycleTimer = setTimeout(cycleBetweenScreens, this.holdingCycleTimeout)
    },
    
    stopHoldingCycle() {
      console.log('Stopping holding cycle')
      this.isInHoldingCycle = false
      if (this.holdingCycleTimer) {
        clearTimeout(this.holdingCycleTimer)
        this.holdingCycleTimer = null
      }
    },
    
    updateGameSettings(settings) {
      console.log('Updating game settings:', settings)
      this.gameSettings = { ...this.gameSettings, ...settings }
      this.holdingCycleTimeout = settings.holdingCycleTimeout || this.holdingCycleTimeout
      
      // Show settings saved notification
      this.showSettingsSaved = true
      setTimeout(() => {
        this.showSettingsSaved = false
      }, 3000)
    },
    
    handleStorageChange(event) {
      if (event.key === 'triforce-settings-broadcast') {
        try {
          const broadcastData = JSON.parse(event.newValue)
          console.log('Received settings broadcast via localStorage:', broadcastData)
          this.updateGameSettings(broadcastData.settings)
        } catch (error) {
          console.error('Error parsing broadcast settings:', error)
        }
      }
    },
    
    async preloadBackgrounds() {
      const imagePromises = []
      
      // Define available tumor images (skipping missing ones like 13)
      const availableTumorImages = [1,2,3,4,5,6,7,8,9,10,11,12,14,15,16,17,18,19,20,21,22,23]
      
      // Preload available tumor backgrounds
      availableTumorImages.forEach(i => {
        const imagePath = `/backgrounds/tumor ${i}.png`
        imagePromises.push(this.preloadImage(`tumor${i}`, imagePath))
      })
      
      // Preload other backgrounds
      imagePromises.push(this.preloadImage('noTumor', '/backgrounds/no tumor bladder.png'))
      
      try {
        await Promise.all(imagePromises)
      } catch (error) {
      }
    },
    
    preloadImage(name, path) {
      return new Promise((resolve, reject) => {
        const img = new Image()
        
        img.onload = () => {
          this.preloadedImages[name] = img
          resolve()
        }
        
        img.onerror = () => {
          reject(new Error(`Failed to load image: ${path}`))
        }
        
        img.src = path
      })
    },
    
    async preloadAllAssets() {
      
      try {
        await Promise.all([
          this.audio.initSounds(),
          this.preloadBackgrounds()
        ])
        
        this.assetsLoaded = true
        
        // Start holding cycle when assets are loaded and we're on holding screen
        if (this.currentScreen === 'holding' && !this.currentTeam) {
          console.log('Assets loaded, starting holding cycle')
          setTimeout(() => this.startHoldingCycle(), 100) // Small delay to ensure Vue has updated
        }
      } catch (error) {
        this.assetsLoaded = true // Still allow game to proceed
        
        // Start holding cycle even if assets failed to load
        if (this.currentScreen === 'holding' && !this.currentTeam) {
          console.log('Assets loading failed, but starting holding cycle anyway')
          setTimeout(() => this.startHoldingCycle(), 100)
        }
      }
    },
    
    // Triforce element helper methods
    getElementState(chain, color) {
      if (color === 'yellow') {
        return 'cell' // Yellow always shows as cell
      }
      if (color === 'blue') {
        if (chain.progress < 1) return 'hidden'
        if (chain.progress === 1) return 'target'
        return 'cell'
      }
      if (color === 'purple') {
        if (chain.progress < 2) return 'hidden'
        if (chain.progress === 2) return 'target'
        return 'cell'
      }
      return 'hidden'
    },
    
    getElementImage(chain, color) {
      const state = this.getElementState(chain, color)
      if (state === 'target') {
        return `/${color.toUpperCase()}TARGET.png`
      }
      if (state === 'cell') {
        return `/${color}-cell.png`
      }
      return ''
    },
    
    shouldShowElement(chain, color) {
      return this.getElementState(chain, color) !== 'hidden'
    },
    
    shouldGlow(chain, color) {
      // Glow the next target in the sequence
      if (color === 'blue') return chain.progress === 1   // Glow blue after hitting yellow (chain starts at progress 1)
      if (color === 'purple') return chain.progress === 2 // Glow purple after hitting blue
      return false // Yellow never glows (floating targets glow instead)
    },
    
    getElementStyle(color) {
      const pos = this.triforcePositions[color]
      return {
        position: 'absolute',
        top: pos.top + 'px',
        left: pos.left + 'px',
        zIndex: 10
      }
    },
    
    // Animation helper methods
    isTriforceCompleting(chain) {
      // Access animationTick to ensure reactivity
      this.animationTick
      
      return chain.progress >= 3 && 
             chain.completedTime && 
             (Date.now() - chain.completedTime) < 2000
    },
    
    shouldShowTriforce(chain) {
      // Always show triforces - let removeCompletedChains handle removal
      // This prevents flicker between shouldShowTriforce and removeCompletedChains timing
      return true
    },
    
    // Background management methods
    getCurrentBackgroundUrl() {
      return `/backgrounds/tumor ${this.currentTumorLevel}.png`
    },
    
    progressToNextBackground() {
      if (this.currentTumorLevel > 1 && !this.backgroundTransitioning) {
        this.backgroundTransitioning = true
        
        // Find the next available background
        const availableTumorImages = [1,2,3,4,5,6,7,8,9,10,11,12,14,15,16,17,18,19,20,21,22,23]
        const currentIndex = availableTumorImages.indexOf(this.currentTumorLevel)
        
        if (currentIndex > 0) {
          this.currentTumorLevel = availableTumorImages[currentIndex - 1]
        } else {
          // If we're at the end, use the final image
          this.currentTumorLevel = 1
        }
        
        
        // Reset transition flag after animation
        setTimeout(() => {
          this.backgroundTransitioning = false
        }, 3000)
      }
    },
    
    // start the instruction screens - this gets called when we get a game start signal from the socket
    startInstructionFlow(skipToGame = false) {
      
      this.timers.cleanupTimers()
      
      if (skipToGame) {
        // Skip instructions and go straight to game
        this.startGameplay()
        return
      }
      
      this.currentScreen = 'instructions'
      
      // Reset typewriter effect
      this.visibleInstructions = 0
      this.currentTypingIndex = -1
      this.displayedText = ''
      
      // Start typewriter effect
      this.startTypewriterEffect()
      
      // Don't set auto-progress timer here - it will be set when typewriter completes
    },
    
    progressInstructions() {
      clearTimeout(this.instructionTimer)
      
      if (this.currentScreen === 'instructions') {
        this.currentScreen = 'instructions-1'
        
        // Auto-progress after 5 seconds (unless in debug mode)
        if (!this.debugMode) {
          this.timers.setInstructionTimer(() => {
            // Only proceed if we're still in the right state
            if (this.currentScreen === 'instructions-1') {
              this.playStartGameSoundAndCountdown()
            } else {
            }
          }, 5000)
        }
      } else if (this.currentScreen === 'instructions-1') {
        this.playStartGameSoundAndCountdown()
      }
    },
    
    // play the start game sound effect then move to countdown after a delay
    playStartGameSoundAndCountdown() {
      
      // Only play if we're in the right screen state
      if (this.currentScreen !== 'instructions-1') {
        return
      }
      
      // Play start-game sound first
      this.audio.playSound('startGame')
      
      // Wait for start-game sound to finish, then start countdown
      setTimeout(() => {
        // Double check we're still in the right state
        if (this.currentScreen === 'instructions-1') {
          this.startCountdown()
        } else {
        }
      }, 1000) // 1 second delay to let start-game sound play
    },
    
    // start the 5-4-3-2-1 countdown with audio and visuals
    startCountdown() {
      
      this.timers.cleanupTimers()
      this.currentScreen = 'countdown'
      this.countdownValue = 5
      
      // Play the entire countdown sequence once
      if (this.currentScreen === 'countdown') {
        this.audio.playSound('countdownSequence')
      }
      
      // Visual countdown timer (synchronized with audio)
      this.timers.setCountdownTimer(() => {
        this.countdownValue--
        
        if (this.countdownValue < 0) {
          this.timers.cleanupTimer('countdownTimer')
          
          // Show ACTIVATE for 1 second
          setTimeout(() => {
            if (this.currentScreen === 'countdown') {
              this.startGameplay()
            } else {
            }
          }, 1000)
        }
      }, 1000)
    },
    
    // start the actual game - reset everything and begin spawning targets
    startGameplay() {
      // Clean up any existing timers first to prevent duplicates
      this.timers.cleanupTimers()
      
      this.currentScreen = 'game'
      this.timeRemaining = this.gameSettings.duration
      this.score = 0
      this.triforceChains = []
      this.triforceCompletions = 0
      this.targetsHit = { yellow: 0, blue: 0, purple: 0 }
      this.chainIdCounter = 0
      this.activeCircles = []
      this.tenSecondWarningPlayed = false
      this.currentTumorLevel = 23
      this.backgroundTransitioning = false
      this.showRedGlow = false
      
      // Initialize control group position
      this.controlGroupPosition.x = Math.max(60, Math.min(window.innerWidth - 320, window.innerWidth / 2 - 150))
      
      this.timers.setGameTimer(() => {
        this.timeRemaining -= 100
        
        // Start 10-second warning loop and red glow
        if (this.timeRemaining <= 10000 && !this.tenSecondWarningPlayed) {
          this.audio.startTenSecondWarningLoop(() => this.currentScreen)
          this.tenSecondWarningPlayed = true
          this.showRedGlow = true
        }
        
        if (this.timeRemaining <= 0) {
          this.endGame()
        }
      }, 100)
      
      this.timers.setSpawnTimer(() => {
        this.spawnCircle()
      }, this.gameSettings.spawnRate)
      
      this.timers.setAnimationTimer(() => {
        this.updateControlCircles()
        this.updateFloatingCircles()
        this.updateTriforceChains()
        this.removeCompletedChains() // Clean up completed chains regularly
        this.animationTick++ // Force reactivity for triforce animations
      }, 16)
    },
    
    async endGame() {
      this.timers.cleanupTimers()
      this.showRedGlow = false
      
      // Stop all audio including 10-second warning before changing screen
      if (this.audio && this.audio.stopAllSounds) {
        this.audio.stopAllSounds()
      }
      
      this.currentScreen = 'end'
      
      // Save score to database
      if (this.currentTeam && this.score > 0) {
        try {
          await gameDatabase.saveScore(this.currentTeam, this.score)
        } catch (error) {
          console.error('Error saving score:', error)
        }
      }
      
      // Notify control panel that game ended (for current game tracking)
      this.socket.emit('game-ended', {
        teamName: this.currentTeam,
        score: this.score,
        triforceCompletions: this.triforceCompletions,
        targetsHit: this.targetsHit,
        timestamp: Date.now()
      })
      
      // Play game over sound after a brief delay to ensure warning sound stopped
      setTimeout(() => {
        this.audio.playSound('gameOver')
      }, 100)
      
      // Show leaderboard after 20 seconds, then start holding cycle
      setTimeout(() => {
        this.currentScreen = 'leaderboard'
        
        // Return to holding cycle after showing leaderboard for 15 seconds  
        setTimeout(() => {
          this.timers.cleanupTimers() // Ensure all audio is stopped
          if (this.audio && this.audio.stopAllSounds) {
            this.audio.stopAllSounds()
          }
          this.startHoldingCycle()
        }, 15000)
      }, 20000)
    },
    
    async endGameFromControl() {
      // Handle manual end game from control panel
      this.timers.cleanupTimers()
      this.showRedGlow = false
      
      // Stop all audio immediately (including 10-second warning)
      if (this.audio && this.audio.stopAllSounds) {
        this.audio.stopAllSounds()
      }
      
      // Save score to database
      if (this.currentTeam && this.score > 0) {
        try {
          await gameDatabase.saveScore(this.currentTeam, this.score)
        } catch (error) {
          console.error('Error saving score:', error)
        }
      }
      
      // Send end game signal to control panel (NameEntryView will handle stats/leaderboard)
      this.socket.emit('end-game-request', {
        teamName: this.currentTeam,
        score: this.score,
        triforceCompletions: this.triforceCompletions,
        targetsHit: this.targetsHit,
        timestamp: Date.now()
      })
      
      // Return to holding cycle immediately (stats will be shown in NameEntryView)
      this.startHoldingCycle()
    },
    
    
    startTypewriterEffect() {
      this.typeNextLine()
    },
    
    typeNextLine() {
      if (this.currentTypingIndex < this.instructions.length - 1) {
        this.currentTypingIndex++
        this.visibleInstructions = this.currentTypingIndex + 1
        this.displayedText = ''
        this.typeCurrentLine()
      } else {
        // All lines complete - start auto-progress timer (unless in debug mode)
        if (!this.debugMode) {
          this.timers.setInstructionTimer(() => {
            // Only proceed if we're still in the right state
            if (this.currentScreen === 'instructions') {
              this.progressInstructions()
            } else {
            }
          }, 5000)
        }
      }
    },
    
    typeCurrentLine() {
      const currentInstruction = this.instructions[this.currentTypingIndex]
      const targetLength = this.displayedText.length + 1
      
      if (targetLength <= currentInstruction.length) {
        this.displayedText = currentInstruction.substring(0, targetLength)
        this.timers.setTypewriterTimer(() => {
          this.typeCurrentLine()
        }, 50) // 50ms delay between characters
      } else {
        // Line is complete, wait a bit then start next line
        this.timers.setTypewriterTimer(() => {
          this.typeNextLine()
        }, 800) // 800ms pause between lines
      }
    },
    
    handleKeyPress(event) {
      const key = event.key.toLowerCase()
      
      // Handle instruction screen progression
      if (this.currentScreen === 'instructions' || this.currentScreen === 'instructions-1') {
        if (key === 'a' || key === 's' || key === 'd') {
          // Play appropriate navigation sound
          if (this.currentScreen === 'instructions') {
            this.audio.playSound('navigation')
          }
          // Note: start-game sound is handled in playStartGameSoundAndCountdown()
          this.progressInstructions()
          return
        }
      }
      
      // Handle end screen progression to leaderboard
      if (this.currentScreen === 'end') {
        if (key === 'a' || key === 's' || key === 'd') {
          this.currentScreen = 'leaderboard'
          
          // Return to holding cycle after showing leaderboard for 15 seconds  
          setTimeout(() => {
            this.timers.cleanupTimers()
            if (this.audio && this.audio.stopAllSounds) {
              this.audio.stopAllSounds()
            }
            this.startHoldingCycle()
          }, 15000)
          return
        }
      }
      
      if (this.currentScreen !== 'game') return
      
      let color
      
      switch (key) {
        case 'a':
          color = 'yellow'
          break
        case 's':
          color = 'blue'
          break
        case 'd':
          color = 'purple'
          break
        default:
          return
      }
      
      
      if (this.debugMode && !this.debugFrozen) {
        this.enterDebugMode(color)
      }
      
      this.activateBeam(color)
      this.audio.playSound('shoot')
      const hitSomething = this.checkCircleHit(color)
      
      // Play hit or miss sound after a short delay
      setTimeout(() => {
        if (hitSomething) {
          this.audio.playSound('hit')
        } else {
          this.audio.playSound('miss')
        }
      }, 100)
    },
    
    activateBeam(color) {
      console.log('Activating beam for color:', color)
      this.lightBeams[color] = true
      setTimeout(() => {
        this.lightBeams[color] = false
      }, 300)
    },
    
    spawnCircle() {
      if (this.currentScreen !== 'game') return
      
      // Only spawn yellow targets - they're the first in the sequence
      const circle = {
        id: this.circleIdCounter++,
        color: 'yellow',
        x: Math.random() * (window.innerWidth - 262) + 131,
        y: Math.random() * (window.innerHeight - 434) + 192,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
        timeout: Date.now() + this.gameSettings.circleTimeout,
        spawnTime: Date.now()
      }
      
      this.activeCircles.push(circle)
    },
    
    updateControlCircles() {
      if (this.debugMode && this.debugFrozen) return // Don't move control group when frozen
      
      const speed = 3
      const margin = 60
      const groupWidth = 300 // 3 circles + spacing + safety margin
      const maxX = Math.max(margin, window.innerWidth - margin - groupWidth)
      
      this.controlGroupPosition.x += this.controlGroupPosition.direction * speed
      
      if (this.controlGroupPosition.x <= margin) {
        this.controlGroupPosition.x = margin
        this.controlGroupPosition.direction = 1
      } else if (this.controlGroupPosition.x >= maxX) {
        this.controlGroupPosition.x = maxX
        this.controlGroupPosition.direction = -1
      }
    },
    
    updateFloatingCircles() {
      if (this.debugMode && this.debugFrozen) return // Don't update positions when frozen
      
      const now = Date.now()
      
      this.activeCircles = this.activeCircles.filter(circle => {
        // Remove timed out circles
        if (now > circle.timeout) {
          return false
        }
        
        // Update position
        circle.x += circle.vx
        circle.y += circle.vy
        
        // Bounce off walls
        if (circle.x <= 50 || circle.x >= window.innerWidth - 131) {
          circle.vx *= -1
          circle.x = Math.max(50, Math.min(window.innerWidth - 131, circle.x))
        }
        if (circle.y <= 50 || circle.y >= window.innerHeight - 292) {
          circle.vy *= -1
          circle.y = Math.max(50, Math.min(window.innerHeight - 292, circle.y))
        }
        
        return true
      })
    },
    
    createTriforceChain(startX, startY) {
      const chain = {
        id: this.chainIdCounter++,
        progress: 1, // Started with blue hit
        x: startX,
        y: startY,
        vx: (Math.random() - 0.5) * 1.5,
        vy: (Math.random() - 0.5) * 1.5,
        createdTime: Date.now()
      }
      
      this.triforceChains.push(chain)
      return chain
    },

    updateTriforceChains() {
      if (this.debugMode && this.debugFrozen) return
      
      this.triforceChains.forEach(chain => {
        if (chain.progress >= 3) return // Completed chains don't move
        
        // Update position
        chain.x += chain.vx
        chain.y += chain.vy
        
        // Bounce off walls (accounting for chain size 200x160)
        if (chain.x <= 50 || chain.x >= window.innerWidth - 270) {
          chain.vx *= -1
          chain.x = Math.max(50, Math.min(window.innerWidth - 270, chain.x))
        }
        if (chain.y <= 50 || chain.y >= window.innerHeight - 350) {
          chain.vy *= -1
          chain.y = Math.max(50, Math.min(window.innerHeight - 350, chain.y))
        }
      })
    },

    removeCompletedChains() {
      // Remove chains that have been completed for more than 2 seconds (animation duration)
      const now = Date.now()
      this.triforceChains = this.triforceChains.filter(chain => {
        if (chain.progress >= 3 && chain.completedTime && (now - chain.completedTime) > 2000) {
          return false
        }
        return true
      })
    },
    
    checkCircleHit(color) {
      const beamCenterX = hitDetection.getBeamCenterX(color, this.controlGroupPosition)
      if (!beamCenterX) return false
      
      // In debug mode, use debug hit checking
      if (this.debugMode && this.debugFrozen) {
        const { hitCount, hitCircles } = hitDetection.checkDebugHits(
          color, 
          beamCenterX, 
          this.activeCircles, 
          this.triforceChains, 
          this.triforcePositions, 
          this.getCircleDisplayY.bind(this), 
          window.innerHeight
        )
        this.debugHitCircles = hitCircles
        return hitCount > 0
      }

      // Regular gameplay - use centralized hit detection
      const hits = hitDetection.processHits(
        color,
        beamCenterX,
        this.activeCircles,
        this.triforceChains,
        this.triforcePositions,
        this.getCircleDisplayY.bind(this),
        window.innerHeight
      )
      
      // Process yellow circle hits
      if (hits.circles.length > 0) {
        hits.circles.reverse().forEach(hit => {
          this.activeCircles.splice(hit.index, 1)
          this.score += 10
          this.targetsHit.yellow++
          this.createTriforceChain(hit.circle.x - 100, hit.circle.y - 80)
        })
      }
      
      // Process triforce chain hits
      if (hits.chains.length > 0) {
        hits.chains.forEach(chain => {
          if (color === 'blue') {
            chain.progress = 2
            this.score += 10
            this.targetsHit.blue++
          } else if (color === 'purple') {
            chain.progress = 3
            chain.completedTime = Date.now()
            this.score += 30
            this.targetsHit.purple++
            this.triforceCompletions++
            this.audio.playSound('triforce')
            this.progressToNextBackground()
            this.startTriforceCompleteAnimation(chain)
          }
        })
      }
      
      // Clean up old completed chains
      this.removeCompletedChains()
      
      return hits.hitSomething
    },

    
    startTriforceCompleteAnimation(chain) {
      // Animation is handled by CSS class in template
      // Chain will be removed by removeCompletedChains after delay
    },
    
    getCircleColor(color) {
      switch (color) {
        case 'blue':
          return '#00ffff'
        case 'yellow':
          return '#ffff00'
        case 'purple':
          return '#ff00ff'
        default:
          return '#ffffff'
      }
    },

    getCircleDisplayY(circle) {
      // Don't add bob if frozen in debug mode
      if (this.debugMode && this.debugFrozen) {
        return circle.y
      }
      
      const now = Date.now()
      const bob = Math.sin((now - circle.spawnTime) / 500) * 10
      return circle.y + bob
    },

    getTargetImage(color) {
      switch (color) {
        case 'blue':
          return '/BLUETARGET.png'
        case 'yellow':
          return '/YELLOWTARGET.png'
        case 'purple':
          return '/PURPLETARGET.png'
        default:
          return '/BLUETARGET.png'
      }
    },

    enterDebugMode(selectedColor) {
      this.debugFrozen = true
      this.debugActiveBeam = selectedColor
      this.debugHitCircles.clear()
      
      // Restart after 5 seconds
      setTimeout(() => {
        this.debugFrozen = false
        this.debugActiveBeam = null
        this.debugHitCircles.clear()
        // Restart the game
        this.startGameplay()
      }, 5000)
    }
  }
}
</script>

<style scoped>
/* Copy all the existing CSS styles from the original HTML */
.game-container {
  position: relative;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
}

/* Loading Screen */
.loading-screen {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background: linear-gradient(135deg, #0f0f23, #1a1a2e);
}

.loading-container {
  text-align: center;
}

.loading-title {
  font-size: 36px;
  color: #00ffff;
  text-shadow: 0 0 20px #00ffff;
  margin-bottom: 20px;
}

.loading-text {
  font-size: 18px;
  color: #ffffff;
  margin-bottom: 30px;
}

.loading-spinner {
  width: 50px;
  height: 50px;
  border: 3px solid rgba(0, 255, 255, 0.3);
  border-radius: 50%;
  border-top: 3px solid #00ffff;
  animation: spin 1s linear infinite;
  margin: 0 auto;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* Holding Screen */
.holding-screen {
  position: relative;
  width: 100vw;
  height: 100vh;
  background: url('/start-screen.png') center/100% 100%;
}

.logo-bounce {
  position: absolute;
  top: 0px;
  left: 50%;
  transform: translateX(-50%);
  animation: logoShrinkBounce 60s ease-out infinite;
}

.logo-bounce img {
  width: 618px;
  height: 613px;
}

@keyframes logoShrinkBounce {
  0% {
    transform: translateX(-50%) scale(1.5);
    opacity: 0;
  }
  3% {
    transform: translateX(-50%) scale(0.9);
    opacity: 1;
  }
  4% {
    transform: translateX(-50%) scale(1.05);
  }
  5% {
    transform: translateX(-50%) scale(1);
  }
  100% {
    transform: translateX(-50%) scale(1);
    opacity: 1;
  }
}

.holding-text {
  position: absolute;
  top: 729px;
  left: 50%;
  transform: translateX(-50%);
  color: #FC0;
  font-family: Lexend;
  font-size: 55px;
  font-style: normal;
  font-weight: 700;
  line-height: normal;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  animation: typewriterText 5s infinite;
}

.tap-to-start {
  position: absolute;
  bottom: 51px;
  left: 50%;
  transform: translateX(-50%);
  color: #FFF;
  text-align: center;
  font-family: "Druk Wide Trial";
  font-size: 20px;
  font-style: normal;
  font-weight: 500;
  line-height: normal;
  letter-spacing: 4px;
  white-space: nowrap;
  overflow: hidden;
  animation: typewriterText 5s infinite;
}

@keyframes typewriterText {
  0% {
    width: 0;
  }
  40% {
    width: 100%;
  }
  60% {
    width: 100%;
  }
  80% {
    width: 0;
  }
  100% {
    width: 0;
  }
}

.instruction-text {
  position: absolute;
  left: 137px;
  top: 165px;
  color: white;
  font-size: 40px;
  font-weight: bold;
  z-index: 10;
  padding-left: 40px;
}

.instruction-text ul {
  padding: 0;
  margin: 0;
}

.instruction-text li {
  margin-bottom: 10px;
  opacity: 0;
  animation: fadeInInstruction 0.5s ease-in-out forwards;
}

.instruction-text li.typing {
  opacity: 1;
}

@keyframes fadeInInstruction {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Instruction Screens */
.instruction-screen {
  position: relative;
  width: 100vw;
  height: 100vh;
  background: url('/instructions.png') center/100% 100%;
}

.instruction-screen-2 {
  position: relative;
  width: 100vw;
  height: 100vh;
  background: url('/instructions-1.png') center/100% 100%;
}

/* Countdown Screen */
.countdown-screen {
  position: relative;
  width: 100vw;
  height: 100vh;
  background: url('/gameplay-frame.png') center/100% 100%;
}

.countdown-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 100;
}

.countdown-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.countdown-number {
  font-size: 200px;
  font-weight: bold;
  color: white;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.8);
  animation: countdownPulse 0.8s ease-in-out;
  margin-bottom: 10px;
}

.countdown-subtitle {
  font-size: 32px;
  font-weight: bold;
  color: white;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.8);
  letter-spacing: 2px;
}

.countdown-activate {
  font-size: 120px;
  font-weight: bold;
  color: white;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.8);
  animation: activatePulse 0.8s ease-in-out;
  letter-spacing: 4px;
}

@keyframes countdownPulse {
  0% { transform: scale(0.5); opacity: 0; }
  50% { transform: scale(1.2); opacity: 1; }
  100% { transform: scale(1); opacity: 1; }
}

@keyframes activatePulse {
  0% { transform: scale(0.5); opacity: 0; }
  50% { transform: scale(1.3); opacity: 1; }
  100% { transform: scale(1); opacity: 1; }
}


.team-display {
  font-size: 20px;
  color: #ffff00;
  margin-top: 20px;
}

.connection-status {
  position: absolute;
  bottom: 20px;
  right: 20px;
  font-size: 14px;
  padding: 5px 10px;
  border-radius: 5px;
  background: rgba(0, 0, 0, 0.5);
}

.connection-status .connected {
  color: #00ff00;
}

.connection-status .error {
  color: #ff6666;
}

.settings-saved-status {
  position: absolute;
  bottom: 60px;
  right: 20px;
  font-size: 14px;
  padding: 5px 10px;
  border-radius: 5px;
  background: rgba(0, 0, 0, 0.5);
}

.settings-saved-status .success {
  color: #00ff00;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

/* Game Screen */
.game-screen {
  position: relative;
  width: 100vw;
  height: 100vh;
  background-size: 100% 100%;
  background-position: center;
  background-repeat: no-repeat;
  transition: background-image 3s ease-in-out;
}

.game-screen::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: url('/gameplay-frame.png') center/100% 100%;
  pointer-events: none;
  z-index: 1;
}

.game-ui {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 2;
}

.score-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.score-section {
  position: relative;
  width: 100%;
  height: 100%;
}

.target-scores {
  position: relative;
  width: 100%;
  height: 100%;
}

.target-score-item {
  position: absolute;
  display: flex;
  align-items: center;
  gap: 8px;
}

.target-score-item:nth-child(1) {
  top: 106px;
  left: 95px;
}

.target-score-item:nth-child(2) {
  top: 106px;
  left: 195px;
}

.target-score-item:nth-child(3) {
  top: 106px;
  left: 295px;
}

.triforce-score {
  position: absolute;
  top: 106px;
  left: 411px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.score-icon {
  width: 24px;
  height: 24px;
}

.triforce-icon-small {
  width: 24px;
  height: 24px;
  background: linear-gradient(45deg, #FDCE60, #00B9F0, #620185);
  clip-path: polygon(50% 0%, 0% 100%, 100% 100%);
}

.score-count {
  color: #FFF;
  font-family: "Druk Wide Trial";
  font-size: 30px;
  font-style: normal;
  font-weight: 500;
  line-height: normal;
  min-width: 30px;
}

.timer {
  position: absolute;
  top: 16px;
  right: 28px;
  color: #FFF;
  font-family: "Druk Wide Trial";
  font-size: 30px;
  font-style: normal;
  font-weight: 400;
  line-height: normal;
}

/* Team Display */
.team-display-center {
  position: absolute;
  top: 31px;
  left: 50%;
  transform: translateX(-50%);
  max-width: calc(100vw - 40px);
  text-align: center;
  padding: 10px 30px;
  border-radius: 8px;
  pointer-events: none;
}

.team-label {
  color: #FFF;
  text-align: center;
  font-family: "Druk Wide Trial";
  font-size: 20px;
  font-style: normal;
  font-weight: 500;
  line-height: normal;
  letter-spacing: 4px;
}

.team-name {
  color: #FFF;
  text-align: center;
  font-family: "Druk Wide Trial";
  font-size: 50px;
  font-style: normal;
  font-weight: 500;
  line-height: normal;
  text-transform: uppercase;
}

.bottom-bar {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 120px;
  background: rgba(0, 0, 0, 0.4);
  border-top: 2px solid #00ffff;
}

.control-circles {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  gap: 100px;
}

.control-icon-container {
  position: relative;
  width: 60px;
  height: 60px;
  transition: all 0.3s;
}

.control-icon {
  width: 60px;
  height: 60px;
  object-fit: contain;
}

.floating-target {
  position: absolute;
  width: 81px;
  height: 142px;
  transition: all 0.3s;
  max-width: calc(100vw - 80px);
  max-height: calc(100vh - 160px);
}

.floating-target.debug-hit {
  border: 3px solid #ff0000 !important;
  box-shadow: 0 0 15px #ff0000 !important;
  border-radius: 50%;
}

.target-image {
  width: 81px;
  height: 142px;
  object-fit: contain;
}


.cell-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.light-beam {
  position: absolute;
  bottom: 120px;
  width: 60px;
  height: 0;
  background: linear-gradient(to top, currentColor, rgba(255, 255, 255, 0.1));
  transition: height 0.3s;
  left: 50%;
  transform: translateX(-50%);
  border-radius: 30px;
  box-shadow: 0 0 20px currentColor;
}

.light-beam.active {
  height: calc(100vh - 120px);
}

.beam-top-cell {
  position: absolute;
  top: -15px;
  left: 50%;
  transform: translateX(-50%);
  width: 30px;
  height: 30px;
  object-fit: contain;
  z-index: 35;
}

/* Collected Cells Chain */
.collected-chain {
  position: absolute;
  width: 200px;
  height: 160px;
  z-index: 15;
  max-width: calc(100vw - 320px);
  max-height: calc(100vh - 200px);
}

/* Unified Triforce Elements */
.triforce-element {
  width: 81px;
  height: 142px;
  position: relative;
  transition: all 0.3s ease;
  z-index: 10;
}

.triforce-element.glow {
  animation: collectGlow 1s ease-in-out infinite alternate;
  transform: scale(1.1);
}

.triforce-element.glow::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 80px;
  height: 80px;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.6) 0%, rgba(255, 255, 255, 0.3) 40%, transparent 70%);
  border-radius: 50%;
  z-index: -1;
  animation: circleGlow 1s ease-in-out infinite alternate;
}

.element-image {
  width: 81px;
  height: 142px;
  object-fit: contain;
  filter: drop-shadow(0 0 10px rgba(255, 255, 255, 0.3));
}

.triforce-element.glow .element-image {
  filter: drop-shadow(0 0 20px rgba(255, 255, 255, 0.8));
}

@keyframes collectGlow {
  from { transform: scale(1.05); }
  to { transform: scale(1.15); }
}

@keyframes circleGlow {
  from { 
    opacity: 0.6;
    transform: translate(-50%, -50%) scale(1);
  }
  to { 
    opacity: 0.9;
    transform: translate(-50%, -50%) scale(1.2);
  }
}

.triforce-svg {
  position: absolute;
  top: 0;
  left: 0;
  width: 198px;
  height: 188px;
  z-index: 5;
  pointer-events: none;
}

.triforce-svg path:not(.growing-gradient) {
  animation: connectionPulse 2s ease-in-out infinite;
}

@keyframes connectionPulse {
  0%, 100% { opacity: 0.8; }
  50% { opacity: 1; }
}

/* Growing gradient animation for all triforce lines */
.growing-gradient {
  animation: drawPath 0.8s ease-out forwards;
}

/* Specific line lengths for proper drawing animation */
.yellow-blue-line {
  stroke-dasharray: 120;
  stroke-dashoffset: 120;
}

.blue-purple-line {
  stroke-dasharray: 120;
  stroke-dashoffset: 120;
}

.purple-yellow-line {
  stroke-dasharray: 115;
  stroke-dashoffset: 115;
}

@keyframes drawPath {
  to {
    stroke-dashoffset: 0;
  }
}

/* Target fade animations */
.target-container {
  animation: fadeIn 0.5s ease-in-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: scale(0.8);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

/* Floating target fade in animation */
.floating-target {
  animation: fadeIn 0.4s ease-in-out;
}


/* Triforce completion animation */
.collected-chain.triforce-completing {
  animation: triforceCompletePulse 2s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.collected-chain.triforce-completing::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 120px;
  height: 120px;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.8) 0%, rgba(255, 255, 255, 0.4) 40%, transparent 70%);
  border-radius: 50%;
  animation: whitePulseFade 2s ease-out;
  pointer-events: none;
  z-index: 1;
}

@keyframes triforceCompletePulse {
  0% { 
    transform: scale(1); 
    filter: brightness(1);
    opacity: 1;
  }
  25% { 
    transform: scale(1.1); 
    filter: brightness(1.3) drop-shadow(0 0 20px #ffff00);
    opacity: 1;
  }
  50% { 
    transform: scale(1.15); 
    filter: brightness(1.5) drop-shadow(0 0 25px #00ffff);
    opacity: 1;
  }
  70% { 
    transform: scale(1.1); 
    filter: brightness(1.2);
    opacity: 0.8;
  }
  85% { 
    transform: scale(1.02); 
    filter: brightness(0.9);
    opacity: 0.4;
  }
  100% { 
    transform: scale(1); 
    filter: brightness(0.7);
    opacity: 0;
  }
}

@keyframes whitePulseFade {
  0% { 
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.5);
  }
  25% { 
    opacity: 0.8;
    transform: translate(-50%, -50%) scale(1.2);
  }
  50% { 
    opacity: 0.9;
    transform: translate(-50%, -50%) scale(1.5);
  }
  75% { 
    opacity: 0.6;
    transform: translate(-50%, -50%) scale(1.8);
  }
  100% { 
    opacity: 0;
    transform: translate(-50%, -50%) scale(2.2);
  }
}

.collected-chain.triforce-completing .collected-circle {
  animation: circlePulse 1s ease-in-out;
}

.collected-chain.triforce-completing .connection-svg line {
  animation: connectionCompletePulse 1s ease-in-out;
}

@keyframes circlePulse {
  0%, 100% { box-shadow: 0 0 20px currentColor; }
  50% { box-shadow: 0 0 60px currentColor; transform: scale(1.1); }
}

@keyframes connectionCompletePulse {
  0%, 100% { opacity: 0.8; stroke-width: 3; }
  50% { opacity: 1; stroke-width: 6; filter: drop-shadow(0 0 15px currentColor); }
}

.triforce-display {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 200px;
  height: 200px;
}

.triforce-complete {
  width: 100%;
  height: 100%;
  background: linear-gradient(45deg, #00ffff, #ffff00, #ff00ff);
  clip-path: polygon(50% 0%, 0% 100%, 100% 100%);
  animation: triforceGlow 1s ease-in-out infinite alternate;
}

@keyframes triforceGlow {
  from { filter: brightness(1) drop-shadow(0 0 20px currentColor); }
  to { filter: brightness(1.5) drop-shadow(0 0 40px currentColor); }
}

/* End Screen */
.end-screen {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background: linear-gradient(135deg, #1a1a2e, #16213e);
  position: relative;
}

.final-score-panel {
  padding: 50px;
  text-align: center;
  min-width: 500px;
  position: relative;
  backdrop-filter: blur(20px);
  border-radius: 20px;
  border: 3px solid #FFF;
  background: #0F1E2B;
  box-shadow: -21px 4px 51.3px 0 rgba(0, 185, 240, 0.45), 9px 18px 48.8px 0 rgba(98, 1, 133, 0.52), 0 -15px 33.9px 0 rgba(255, 204, 0, 0.45);
}

.final-score-header {
  color: #00B9F0;
  text-align: center;
  font-family: "Druk Wide Trial";
  font-size: 55px;
  font-style: normal;
  font-weight: 1000;
  line-height: normal;
  letter-spacing: 8.25px;
}

.immune-response-text {
  color: #FFF;
  font-family: Lexend;
  font-size: 35px;
  font-style: normal;
  font-weight: 300;
  line-height: normal;
  margin-top: 20px;
}

.divider-line {
  width: 80px;
  height: 3px;
  background: #ffffff;
  margin: 55px auto;
}

.team-section {
  margin-bottom: 30px;
}

.team-section .team-label {
  color: #FDCE60;
  text-align: center;
  font-family: "Druk Wide Trial";
  font-size: 20px;
  font-style: normal;
  font-weight: 500;
  line-height: normal;
  letter-spacing: 4px;
}

.team-section .team-name {
  color: #FFF;
  font-family: Lexend;
  font-size: 45px;
  font-style: normal;
  font-weight: 300;
  line-height: normal;
  margin-top: 15px;
}

.score-section {
  margin-bottom: 0;
}

.score-label {
  color: #FDCE60;
  text-align: center;
  font-family: "Druk Wide Trial";
  font-size: 20px;
  font-style: normal;
  font-weight: 500;
  line-height: normal;
  letter-spacing: 4px;
}

.score-value {
  color: #FFF;
  font-family: Lexend;
  font-size: 45px;
  font-style: normal;
  font-weight: 300;
  line-height: normal;
  margin-top: 15px;
}

.tap-instruction {
  position: absolute;
  bottom: 50px;
  left: 50%;
  transform: translateX(-50%);
  color: #FFF;
  text-align: center;
  font-family: "Druk Wide Trial";
  font-size: 20px;
  font-style: normal;
  font-weight: 500;
  line-height: normal;
  letter-spacing: 4px;
  white-space: nowrap;
  overflow: hidden;
  animation: typewriterText 5s infinite;
}

/* Leaderboard Screen */
.leaderboard-container {
  width: 100vw;
  height: 100vh;
  position: relative;
}


/* Hit detection beam visualization */
.hit-beam {
  position: absolute;
  width: 60px;
  height: calc(100vh - 120px);
  border: 2px dashed;
  opacity: 0.3;
  pointer-events: none;
  background: rgba(255, 255, 255, 0.05);
}

/* Red warning glow for last 10 seconds */
.red-warning-glow {
  position: absolute;
  top: 10px;
  left: 10px;
  right: 10px;
  bottom: 10px;
  border: 8px solid rgba(255, 0, 0, 0.8);
  border-radius: 30px;
  background: transparent;
  box-shadow: 
    inset 0 0 80px rgba(255, 0, 0, 0.3),
    0 0 60px rgba(255, 0, 0, 0.6);
  animation: dramaticRedPulse 0.6s ease-in-out infinite alternate;
  pointer-events: none;
  z-index: 50;
}

@keyframes dramaticRedPulse {
  0% {
    opacity: 0.6;
    border-color: rgba(255, 0, 0, 0.6);
    box-shadow: 
      inset 0 0 60px rgba(255, 0, 0, 0.2),
      0 0 40px rgba(255, 0, 0, 0.4);
  }
  100% {
    opacity: 1;
    border-color: rgba(255, 0, 0, 1);
    box-shadow: 
      inset 0 0 100px rgba(255, 0, 0, 0.4),
      0 0 80px rgba(255, 0, 0, 0.8);
  }
}
</style>