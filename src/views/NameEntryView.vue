<template>
  <div class="control-view">
    <div class="control-container">
      <h1 class="title">CONTROL VIEW</h1>
      
      <!-- Name Entry Section -->
      <div class="name-input-section">
        <label class="input-label">Add a name to the list:</label>
        <div class="input-row">
          <input 
            v-model="newTeamName" 
            class="team-input" 
            @keyup.enter="addName"
          >
          <button 
            @click="addName" 
            class="add-name-btn"
            :disabled="!newTeamName.trim()"
          >
            Add Name
          </button>
        </div>
      </div>

      <!-- Current Game Section -->
      <div v-if="currentGame" class="current-game-section">
        <div class="current-game-header">
          Current Game: {{ currentGame.teamName }}
        </div>
        <button @click="endCurrentGame" class="end-game-btn">
          End Game
        </button>
      </div>

      <!-- New Names Section -->
      <div class="names-section">
        <div class="section-header new-names-header" @click="toggleNewNames">
          New Names ({{ newNames.length }})
          <span class="toggle-icon">{{ showNewNames ? '-' : '+' }}</span>
        </div>
        <div v-show="showNewNames" class="names-list">
          <div 
            v-for="name in newNames" 
            :key="'new-' + name"
            class="name-item"
          >
            <span class="name-text">{{ name }}</span>
            <button 
              @click="startGameForPlayer(name, false)" 
              class="start-btn"
            >
              Start Game
            </button>
          </div>
        </div>
      </div>

      <!-- Old Names Section -->
      <div class="names-section">
        <div class="section-header old-names-header" @click="toggleOldNames">
          Old Names ({{ oldNames.length }})
          <span class="toggle-icon">{{ showOldNames ? '-' : '+' }}</span>
        </div>
        <div v-show="showOldNames" class="names-list">
          <div 
            v-for="name in oldNames" 
            :key="'old-' + name"
            class="name-item"
          >
            <span class="name-text">{{ name }}</span>
            <button 
              @click="startGameForPlayer(name, true)" 
              class="restart-btn"
            >
              Restart Game
            </button>
          </div>
        </div>
      </div>

      <!-- Admin Settings Panel -->
      <div class="admin-section">
        <div class="section-header admin-header" @click="toggleAdmin">
          Game Settings
          <span class="toggle-icon">{{ showAdmin ? '-' : '+' }}</span>
        </div>
        <div v-show="showAdmin" class="admin-panel">
          <div class="admin-grid">
            <!-- Game Duration -->
            <div class="admin-control">
              <label>Game Duration (ms)</label>
              <input v-model.number="gameSettings.duration" type="number" step="1000" min="10000">
            </div>
            
            <!-- Target Timeout -->
            <div class="admin-control">
              <label>Target Timeout (ms)</label>
              <input v-model.number="gameSettings.circleTimeout" type="number" step="500" min="1000">
            </div>
            
            <!-- Spawn Rate -->
            <div class="admin-control">
              <label>Spawn Rate (ms)</label>
              <input v-model.number="gameSettings.spawnRate" type="number" step="100" min="500">
            </div>
            
            <!-- Holding Cycle Timeout -->
            <div class="admin-control">
              <label>Holding Cycle Time (ms)</label>
              <input v-model.number="gameSettings.holdingCycleTimeout" type="number" step="5000" min="5000">
            </div>
            
            <!-- End Screen Duration -->
            <div class="admin-control">
              <label>End Screen Duration (ms)</label>
              <input v-model.number="gameSettings.endScreenDuration" type="number" step="1000" min="5000">
            </div>
            
            <!-- Leaderboard Duration -->
            <div class="admin-control">
              <label>Leaderboard Duration (ms)</label>
              <input v-model.number="gameSettings.leaderboardDuration" type="number" step="1000" min="5000">
            </div>
          </div>
          
          <div class="admin-actions">
            <button @click="saveSettings" class="save-btn" :disabled="saving">
              {{ saving ? 'Saving...' : 'Save Settings' }}
            </button>
            <button @click="resetSettings" class="reset-btn">
              Reset to Default
            </button>
          </div>
        </div>
      </div>

      <!-- Connection Status -->
      <div class="connection-status">
        <div v-if="!socket.isConnected.value" class="status error">
          ⚠ Disconnected from server
        </div>
        <div v-else class="status connected">
          ✓ Connected
        </div>
      </div>
      
      <!-- Success Notification -->
      <div v-if="showSuccess" class="success-status">
        <div class="status success">
          ✓ Settings Saved Successfully
        </div>
      </div>
    </div>

    <!-- Stats Panel Modal -->
    <div v-if="showStatsPanel" class="stats-modal-overlay" @click="closeStatsPanel">
      <div class="stats-modal" @click.stop>
        <div class="final-score-header">FINAL SCORE</div>
        <div class="immune-response-text">Immune Response Received</div>
        <div class="divider-line"></div>
        <div class="team-section">
          <div class="team-label">TEAM</div>
          <div class="team-name">{{ lastGameStats.teamName }}</div>
        </div>
        <div class="score-section">
          <div class="score-label">YOUR SCORE</div>
          <div class="score-value">{{ lastGameStats.score }} pts</div>
        </div>
        <div class="tap-instruction">TAP ANY BUTTON TO VIEW LEADERBOARD</div>
      </div>
    </div>

    <!-- Leaderboard Modal -->
    <div v-if="showLeaderboard" class="leaderboard-modal-overlay">
      <div class="leaderboard-modal">
        <LeaderboardView />
      </div>
    </div>
  </div>
</template>

<script>
import { useSocket } from '../services/socketService.js'
import LeaderboardView from './LeaderboardView.vue'

export default {
  name: 'NameEntryView',
  components: {
    LeaderboardView
  },
  setup() {
    const socket = useSocket()
    return { socket }
  },
  data() {
    return {
      newTeamName: '',
      newNames: [],
      oldNames: [],
      showNewNames: true,
      showOldNames: true,
      currentGame: null,
      showStatsPanel: false,
      showLeaderboard: false,
      lastGameStats: {
        teamName: '',
        score: 0
      },
      gameJustEnded: false,
      showAdmin: false,
      saving: false,
      showSuccess: false,
      gameSettings: {
        duration: 60000,           // Game duration in ms
        circleTimeout: 3000,       // Target timeout in ms  
        spawnRate: 1000,           // Target spawn rate in ms
        holdingCycleTimeout: 60000, // Holding screen cycle time in ms
        endScreenDuration: 20000,  // End screen display time in ms
        leaderboardDuration: 15000 // Leaderboard display time in ms
      },
      defaultSettings: {
        duration: 60000,
        circleTimeout: 3000,
        spawnRate: 1000,
        holdingCycleTimeout: 60000,
        endScreenDuration: 20000,
        leaderboardDuration: 15000
      }
    }
  },
  mounted() {
    // Connect using socket service
    this.socket.connect()
    
    // Load saved names and settings from localStorage
    this.loadSavedNames()
    this.loadSavedSettings()
    
    // Listen for game end events to update current game status
    this.socket.on('game-ended', (data) => {
      // Clear current game - GameView handles its own stats/leaderboard flow
      this.currentGame = null
    })
    
    // Listen for manual end game requests from control panel
    this.socket.on('end-game-request', (data) => {
      // When ended from control panel, show stats here
      this.handleControlEndGame(data)
    })
  },
  methods: {
    addName() {
      const name = this.newTeamName.trim()
      if (name) {
        // Allow duplicate names
        this.newNames.push(name)
        this.newTeamName = ''
        this.saveNames()
      }
    },
    
    startGameForPlayer(name, isRestart) {
      // If a game just ended and we're starting immediately, go straight to instructions
      const skipStats = this.gameJustEnded
      this.gameJustEnded = false
      
      this.currentGame = {
        teamName: name,
        startTime: Date.now(),
        isRestart
      }
      
      // Move player to old names if they're new
      if (!isRestart && this.newNames.includes(name)) {
        const index = this.newNames.indexOf(name)
        this.newNames.splice(index, 1)
        this.oldNames.push(name)
        this.saveNames()
      }
      
      // Send start game message via socket
      this.socket.emit('start-game', {
        teamName: name,
        timestamp: Date.now(),
        skipStats
      })
      
      console.log('Game start signal sent for team:', name)
    },
    
    endCurrentGame() {
      if (this.currentGame) {
        // Use socket service method - server will broadcast to game display
        this.socket.endGame(this.currentGame.teamName)
        // Clear current game immediately when ending from control panel
        this.currentGame = null
      }
    },
    
    handleControlEndGame(data) {
      // When game is ended from control panel, show stats here (not in GameView)
      this.lastGameStats = {
        teamName: data.teamName || this.currentGame?.teamName || '',
        score: data.score || 0
      }
      
      this.currentGame = null
      this.showStatsPanel = true
      
      // Auto-close stats after 5 seconds and show leaderboard
      setTimeout(() => {
        this.closeStatsPanel()
      }, 5000)
    },
    
    closeStatsPanel() {
      this.showStatsPanel = false
      this.showLeaderboard = true
      
      // Hide leaderboard after 15 seconds
      setTimeout(() => {
        this.showLeaderboard = false
        this.gameJustEnded = true // Flag for immediate restart
      }, 15000)
    },
    
    toggleNewNames() {
      this.showNewNames = !this.showNewNames
    },
    
    toggleOldNames() {
      this.showOldNames = !this.showOldNames
    },
    
    saveNames() {
      localStorage.setItem('triforce-new-names', JSON.stringify(this.newNames))
      localStorage.setItem('triforce-old-names', JSON.stringify(this.oldNames))
    },
    
    loadSavedNames() {
      try {
        const savedNewNames = localStorage.getItem('triforce-new-names')
        const savedOldNames = localStorage.getItem('triforce-old-names')
        
        if (savedNewNames) {
          this.newNames = JSON.parse(savedNewNames)
        }
        if (savedOldNames) {
          this.oldNames = JSON.parse(savedOldNames)
        }
      } catch (error) {
        console.warn('Error loading saved names:', error)
      }
    },
    
    toggleAdmin() {
      this.showAdmin = !this.showAdmin
    },
    
    async saveSettings() {
      this.saving = true
      try {
        // Save settings to localStorage
        localStorage.setItem('triforce-game-settings', JSON.stringify(this.gameSettings))
        
        // Broadcast settings to game wall via socket
        console.log('Broadcasting settings:', this.gameSettings)
        this.socket.emit('game-settings-updated', this.gameSettings)
        
        // Also broadcast via localStorage for local testing (fallback)
        localStorage.setItem('triforce-settings-broadcast', JSON.stringify({
          settings: this.gameSettings,
          timestamp: Date.now()
        }))
        
        // Show success notification
        this.showSuccess = true
        setTimeout(() => {
          this.showSuccess = false
        }, 3000)
        
        console.log('Game settings saved and broadcasted:', this.gameSettings)
      } catch (error) {
        console.error('Error saving settings:', error)
      } finally {
        this.saving = false
      }
    },
    
    resetSettings() {
      this.gameSettings = { ...this.defaultSettings }
      console.log('Settings reset to default')
    },
    
    loadSavedSettings() {
      try {
        const savedSettings = localStorage.getItem('triforce-game-settings')
        if (savedSettings) {
          this.gameSettings = { ...this.defaultSettings, ...JSON.parse(savedSettings) }
        }
      } catch (error) {
        console.warn('Error loading saved settings:', error)
      }
    }
  }
}
</script>

<style scoped>
.control-view {
  min-height: 100vh;
  background: linear-gradient(135deg, #0f0f23, #1a1a2e);
  padding: 10px;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  box-sizing: border-box;
}

.control-container {
  width: 100%;
  max-width: 800px;
  border-radius: 20px;
  border: 3px solid #FFF;
  background: rgba(16, 28, 37, 0.35);
  padding: 20px;
  margin-top: 10px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  max-height: calc(100vh - 40px);
  overflow-y: auto;
}

.title {
  font-family: 'Druk Wide Trial', sans-serif;
  font-size: 48px;
  color: #ffffff;
  text-align: center;
  margin-bottom: 40px;
  font-weight: bold;
  letter-spacing: 3px;
}

.name-input-section {
  margin-bottom: 30px;
}

.input-label {
  display: block;
  color: #ffffff;
  font-size: 18px;
  font-weight: 500;
  margin-bottom: 10px;
}

.input-row {
  display: flex;
  gap: 15px;
  align-items: center;
  flex-wrap: wrap;
}

.team-input {
  background: rgba(0, 0, 0, 0.5);
  border: 2px solid #ffffff;
  padding: 15px 20px;
  font-size: 18px;
  color: white;
  flex: 1;
  text-align: left;
  min-width: 200px;
  box-sizing: border-box;
}

.team-input::placeholder {
  color: rgba(255, 255, 255, 0.6);
}

.add-name-btn {
  background: #FC0;
  border: none;
  padding: 15px 25px;
  font-size: 18px;
  color: black;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.2s;
  min-height: 44px;
  touch-action: manipulation;
}

.add-name-btn:hover:not(:disabled) {
  background: #FC0;
  transform: translateY(-1px);
}

.add-name-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.current-game-section {
  background: rgba(255, 0, 0, 0.1);
  border: 2px solid #ff4444;
  padding: 20px;
  margin-bottom: 30px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.current-game-header {
  font-size: 20px;
  color: #ffffff;
  font-weight: bold;
}

.end-game-btn {
  background: #ff4444;
  border: none;
  padding: 12px 20px;
  font-size: 16px;
  color: white;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.2s;
  min-height: 44px;
  touch-action: manipulation;
}

.end-game-btn:hover {
  background: #ff6666;
  transform: translateY(-1px);
}

.names-section {
  margin-bottom: 20px;
}

.section-header {
  padding: 15px 20px;
  font-size: 18px;
  font-weight: bold;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: all 0.2s;
}

.new-names-header {
  background: #FC0;
  color: black;
}

.new-names-header:hover {
  background: #FC0;
}

.old-names-header {
  background: #00B9F0;
  color: black;
}

.old-names-header:hover {
  background: #00B9F0;
}

.admin-header {
  background: #6f42c1;
  color: white;
}

.admin-header:hover {
  background: #8a5cf6;
}

.toggle-icon {
  font-size: 24px;
  font-weight: bold;
}

.names-list {
  background: rgba(0, 0, 0, 0.2);
  padding: 10px 0;
  max-height: 300px;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: rgba(255, 255, 255, 0.3) transparent;
}

.names-list::-webkit-scrollbar {
  width: 6px;
}

.names-list::-webkit-scrollbar-track {
  background: transparent;
}

.names-list::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.3);
  border-radius: 3px;
}

.names-list::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.5);
}

.name-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  margin-bottom: 2px;
}

.name-item:nth-child(odd) {
  background: rgba(255, 255, 255, 0.20);
}

.name-item:nth-child(even) {
  background: rgba(255, 255, 255, 0.10);
}

.name-item:last-child {
  border-bottom: none;
  margin-bottom: 0;
}

.name-text {
  font-size: 18px;
  color: #ffffff;
  font-weight: 500;
}

.start-btn, .restart-btn {
  border: none;
  padding: 12px 20px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.2s;
  min-height: 44px;
  touch-action: manipulation;
}

.start-btn {
  background: #00B9F0;
  color: black;
}

.start-btn:hover {
  background: #00B9F0;
  transform: translateY(-1px);
}

.restart-btn {
  background: #00B9F0;
  color: black;
}

.restart-btn:hover {
  background: #00B9F0;
  transform: translateY(-1px);
}

.connection-status {
  position: fixed;
  bottom: 20px;
  right: 20px;
  font-size: 14px;
  padding: 8px 15px;
  background: rgba(0, 0, 0, 0.7);
}

.success-status {
  position: fixed;
  bottom: 60px;
  right: 20px;
  font-size: 14px;
  padding: 8px 15px;
  background: rgba(0, 0, 0, 0.7);
}

/* Admin Panel Styles */
.admin-section {
  margin-bottom: 20px;
}

.admin-panel {
  background: rgba(0, 0, 0, 0.2);
  padding: 20px;
}

.admin-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 15px;
  margin-bottom: 20px;
}

.admin-control {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.admin-control label {
  color: #ffffff;
  font-size: 14px;
  font-weight: 500;
}

.admin-control input {
  background: rgba(0, 0, 0, 0.5);
  border: 2px solid #666;
  padding: 10px 12px;
  font-size: 16px;
  color: white;
  border-radius: 4px;
  min-height: 44px;
  box-sizing: border-box;
  touch-action: manipulation;
}

.admin-control input:focus {
  outline: none;
  border-color: #6f42c1;
  box-shadow: 0 0 5px rgba(111, 66, 193, 0.3);
}

.admin-actions {
  display: flex;
  gap: 10px;
  justify-content: center;
}

.save-btn {
  background: #28a745;
  border: none;
  padding: 14px 24px;
  font-size: 16px;
  color: white;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.2s;
  border-radius: 4px;
  min-height: 44px;
  touch-action: manipulation;
}

.save-btn:hover:not(:disabled) {
  background: #34ce57;
  transform: translateY(-1px);
}

.save-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.reset-btn {
  background: #dc3545;
  border: none;
  padding: 14px 24px;
  font-size: 16px;
  color: white;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.2s;
  border-radius: 4px;
  min-height: 44px;
  touch-action: manipulation;
}

.reset-btn:hover {
  background: #e85563;
  transform: translateY(-1px);
}

.status.connected {
  color: #00ff00;
}

.status.error {
  color: #ff6666;
}

.status.success {
  color: #00ff00;
}

/* Stats Panel Modal */
.stats-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.8);
  backdrop-filter: blur(10px);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.stats-modal {
  background: linear-gradient(135deg, rgba(0, 30, 60, 0.95), rgba(0, 20, 40, 0.95));
  border: 3px solid #00DDFF;
  padding: 50px;
  text-align: center;
  min-width: 500px;
  position: relative;
  backdrop-filter: blur(20px);
  box-shadow: 0 0 50px rgba(0, 221, 255, 0.3);
}

.final-score-header {
  font-size: 42px;
  font-weight: bold;
  color: #00DDFF;
  margin-bottom: 20px;
  text-shadow: 0 0 20px #00DDFF;
  letter-spacing: 3px;
}

.immune-response-text {
  font-size: 20px;
  color: #ffffff;
  margin-bottom: 40px;
  opacity: 0.9;
}

.divider-line {
  width: 80px;
  height: 2px;
  background: #ffffff;
  margin: 0 auto 40px auto;
}

.team-section {
  margin-bottom: 30px;
}

.team-label {
  font-size: 16px;
  color: #FC0;
  font-weight: bold;
  margin-bottom: 10px;
  letter-spacing: 2px;
}

.team-name {
  font-size: 32px;
  color: #ffffff;
  font-weight: bold;
  margin-bottom: 20px;
}

.score-section {
  margin-bottom: 40px;
}

.score-label {
  font-size: 16px;
  color: #FC0;
  font-weight: bold;
  margin-bottom: 10px;
  letter-spacing: 2px;
}

.score-value {
  font-size: 36px;
  color: #ffffff;
  font-weight: bold;
}

.tap-instruction {
  font-size: 16px;
  color: #ffffff;
  opacity: 0.8;
  position: absolute;
  bottom: 30px;
  left: 50%;
  transform: translateX(-50%);
  letter-spacing: 1px;
}

/* Leaderboard Modal */
.leaderboard-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.9);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 999;
}

.leaderboard-modal {
  width: 90vw;
  height: 90vh;
  background: transparent;
  overflow: hidden;
}

/* Responsive Design */
@media (max-width: 768px) {
  .control-view {
    padding: 5px;
  }
  
  .control-container {
    padding: 15px;
    margin-top: 5px;
    border-radius: 15px;
    max-height: calc(100vh - 20px);
  }
  
  .title {
    font-size: 36px;
    margin-bottom: 30px;
    letter-spacing: 2px;
  }
  
  .input-row {
    flex-direction: column;
    align-items: stretch;
  }
  
  .team-input {
    margin-bottom: 10px;
    min-width: auto;
  }
  
  .add-name-btn {
    width: 100%;
    padding: 18px 25px;
  }
  
  .current-game-section {
    flex-direction: column;
    gap: 15px;
    text-align: center;
  }
  
  .name-item {
    flex-direction: column;
    gap: 10px;
    padding: 20px;
    text-align: center;
  }
  
  .start-btn, .restart-btn {
    width: 100%;
    padding: 16px 20px;
  }
  
  .admin-grid {
    grid-template-columns: 1fr;
  }
  
  .stats-modal {
    width: 90vw;
    padding: 30px 20px;
    min-width: auto;
  }
  
  .final-score-header {
    font-size: 32px;
  }
}

@media (max-width: 480px) {
  .title {
    font-size: 28px;
    letter-spacing: 1px;
  }
  
  .input-label {
    font-size: 16px;
  }
  
  .team-input {
    padding: 12px 15px;
    font-size: 16px;
  }
  
  .add-name-btn {
    font-size: 16px;
    padding: 16px 20px;
  }
  
  .section-header {
    padding: 12px 15px;
    font-size: 16px;
  }
  
  .name-item {
    padding: 15px;
  }
  
  .name-text {
    font-size: 16px;
  }
  
  .start-btn, .restart-btn {
    font-size: 14px;
    padding: 14px 16px;
  }
  
  .final-score-header {
    font-size: 26px;
  }
  
  .team-name {
    font-size: 24px;
  }
  
  .score-value {
    font-size: 28px;
  }
}
</style>