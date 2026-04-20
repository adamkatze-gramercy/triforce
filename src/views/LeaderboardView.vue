<template>
  <div class="leaderboard-container">
    <!-- Main Title -->
    <!-- <div class="main-title">
      <div class="title-line1">TRI-FORCE</div>
      <div class="title-line2">RESPONSE</div>
    </div> -->

    <!-- Top Scores Section -->
    <div class="top-scores-box">
      <div class="section-header top-scores-header">TOP SCORES</div>
      <div class="top-scores-list">
        <div 
          v-for="(score, index) in topScores.slice(0, 3)" 
          :key="score.id || index"
          class="top-score-row"
        >
          <span class="team-name">{{ score.teamName || 'No Team Yet' }}</span>
          <span class="score-value">{{ score.score || 0 }}</span>
        </div>
      </div>
    </div>

    <!-- Recent Scores Section -->
    <div class="recent-scores-box">
      <div class="section-header recent-scores-header">RECENT SCORES</div>
      <div class="recent-scores-grid">
        <div 
          v-for="(score, index) in displayedRecentScores" 
          :key="score.id || index"
          class="recent-score-row"
        >
          <span class="team-name">{{ score.teamName || 'Unknown Team' }}</span>
          <span class="score-value">{{ score.score || 0 }}</span>
        </div>
      </div>
    </div>

    <!-- Decorative Floating Cells -->
    <div class="floating-cells">
      <!-- Top Left -->
      <img src="/yellow-cell.png" alt="yellow cell" class="floating-cell cell-top-left pulsing" />
      <!-- Top Right -->
      <img src="/purple-cell.png" alt="purple cell" class="floating-cell cell-top-right pulsing" />
      <!-- Bottom Left -->
      <img src="/blue-cell.png" alt="blue cell" class="floating-cell cell-bottom-left pulsing" />
      <!-- Bottom Left Purple -->
      <img src="/purple-cell.png" alt="purple cell" class="floating-cell cell-bottom-left-2 pulsing" />
      <!-- Bottom Right Yellow -->
      <img src="/yellow-cell.png" alt="yellow cell" class="floating-cell cell-bottom-right pulsing" />
      <!-- Bottom Right Blue -->
      <img src="/blue-cell.png" alt="blue cell" class="floating-cell cell-bottom-right-2 pulsing" />
    </div>

    <!-- Anktiva Branding -->
    <!-- <div class="branding">
      <div class="anktiva-logo">Anktiva</div>
      <div class="tagline">WHERE SCIENCE BECOMES CURE</div>
    </div> -->
  </div>
</template>

<script>
import { gameDatabase } from '../utils/database.js'

export default {
  name: 'LeaderboardView',
  data() {
    return {
      topScores: [],
      recentScores: [],
      refreshInterval: null
    }
  },
  async mounted() {
    await this.loadScores()
    // Auto-refresh every 30 seconds
    this.refreshInterval = setInterval(() => {
      this.loadScores()
    }, 30000)
  },
  beforeUnmount() {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval)
    }
  },
  computed: {
    displayedRecentScores() {
      // Get recent scores excluding the top 3
      const topScoreIds = this.topScores.slice(0, 3).map(score => score.id).filter(id => id)
      return this.recentScores
        .filter(score => !topScoreIds.includes(score.id))
        .slice(0, 10)
    }
  },
  methods: {
    async loadScores() {
      try {
        const [topScores, recentScores] = await Promise.all([
          gameDatabase.getTopScores(3),
          gameDatabase.getRecentScores(10)
        ])
        
        // Ensure we always have 3 top score slots (pad with empty entries)
        this.topScores = [
          ...topScores,
          ...Array(Math.max(0, 3 - topScores.length)).fill({
            teamName: 'No Team Yet',
            score: 0,
            timestamp: Date.now()
          })
        ]
        
        this.recentScores = recentScores
      } catch (error) {
        console.error('Error loading scores:', error)
        // Fallback data
        this.topScores = Array(3).fill({
          teamName: 'No Team Yet',
          score: 0,
          timestamp: Date.now()
        })
        this.recentScores = []
      }
    },
    
    returnHome() {
      this.$router.push('/')
    }
  }
}
</script>

<style scoped>
.leaderboard-container {
  position: relative;
  width: 100vw;
  height: 100vh;
  background: url('/leaderboard-background.png') center/100% 100%;
  background-repeat: no-repeat;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-sizing: border-box;
  font-family: 'Lexend', sans-serif;
  overflow: hidden;
}

/* Main Title */
.main-title {
  position: absolute;
  top: 60px;
  text-align: center;
  font-weight: bold;
  color: white;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.8);
}

.title-line1 {
  font-size: 48px;
  letter-spacing: 4px;
  margin-bottom: -8px;
}

.title-line2 {
  font-size: 32px;
  letter-spacing: 6px;
  color: #00ffff;
}

/* Top Scores Section */
.top-scores-box {
  position: absolute;
  top: 235px;
  display: flex;
  width: 1260px;
  padding: 30px;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 50px;
}

.section-header {
  text-align: center;
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 15px;
  padding: 8px;
  border-radius: 8px;
}

.top-scores-header {
  color: #F176AD;
  text-align: center;
  font-family: "Druk Wide Trial";
  font-size: 35px;
  font-style: normal;
  font-weight: 1000;
  line-height: normal;
  letter-spacing: 5.25px;
}

.top-scores-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.top-score-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 702px;
  height: 25px;
  padding: 0;
  background: transparent;
  border: none;
}

.top-score-row .team-name,
.top-score-row .score-value {
  color: #FFF;
  font-family: "Lexend Deca";
  font-size: 35px;
  font-style: normal;
  font-weight: 400;
  line-height: 25px;
}

/* Recent Scores Section */
.recent-scores-box {
  position: absolute;
  top: 552px;
  display: inline-flex;
  padding: 30px;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 50px;
}

.recent-scores-header {
  color: #FDCE60;
  text-align: center;
  font-family: "Druk Wide Trial";
  font-size: 35px;
  font-style: normal;
  font-weight: 1000;
  line-height: normal;
  letter-spacing: 5.25px;
}

.recent-scores-grid {
  display: grid;
  grid-template-columns: 550px 550px;
  gap: 15px 20px;
}

.recent-score-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 550px;
  height: 25px;
  padding: 0;
  background: transparent;
  border: none;
}

.recent-score-row .team-name,
.recent-score-row .score-value {
  color: #FFF;
  font-family: "Lexend Deca";
  font-size: 35px;
  font-style: normal;
  font-weight: 400;
  line-height: 25px;
}


/* Anktiva Branding */
.branding {
  position: absolute;
  bottom: 40px;
  text-align: center;
  color: white;
}

.anktiva-logo {
  font-size: 36px;
  font-weight: bold;
  margin-bottom: 5px;
  color: #00ffff;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.8);
}

.tagline {
  font-size: 14px;
  letter-spacing: 2px;
  color: #cccccc;
}

/* Floating Decorative Cells */
.floating-cells {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 1;
}

.floating-cell {
  position: absolute;
  width: 80px;
  height: 80px;
  object-fit: contain;
  filter: drop-shadow(0 0 15px rgba(255, 255, 255, 0.6));
}

.cell-top-left {
  top: 247px;
  left: 154px;
  width: 248px;
  height: 249px;
  aspect-ratio: 247/248;
}

.cell-top-right {
  top: 275px;
  right: 167px;
  width: 273px;
  height: 273px;
  aspect-ratio: 1/1;
}

.cell-bottom-left {
  bottom: 262px;
  left: -164px;
  width: 360px;
  height: 360px;
  aspect-ratio: 1/1;
}

.cell-bottom-left-2 {
  bottom: 105.21px;
  left: 133px;
  width: 227.794px;
  height: 227.794px;
  aspect-ratio: 1/1;
}

.cell-bottom-right {
  bottom: 363px;
  right: -128px;
  width: 248px;
  height: 249px;
  aspect-ratio: 247/248;
}

.cell-bottom-right-2 {
  bottom: -10px;
  right: -46px;
  width: 360px;
  height: 360px;
  aspect-ratio: 1/1;
}

/* Pulsing Animation for Cells */
.pulsing {
  animation: cellPulse 2s ease-in-out infinite;
}

@keyframes cellPulse {
  0%, 100% { 
    transform: scale(1);
    filter: drop-shadow(0 0 8px rgba(255, 255, 255, 0.4));
  }
  50% { 
    transform: scale(1.1);
    filter: drop-shadow(0 0 20px rgba(255, 255, 255, 0.8));
  }
}

</style>