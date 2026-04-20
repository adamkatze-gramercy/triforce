// IndexedDB utility for storing game scores and team data
class GameDatabase {
  constructor() {
    this.dbName = 'TriforceGameDB'
    this.dbVersion = 1
    this.db = null
  }

  async init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion)

      request.onerror = () => {
        reject(request.error)
      }

      request.onsuccess = () => {
        this.db = request.result
        resolve(this.db)
      }

      request.onupgradeneeded = (event) => {
        const db = event.target.result

        // Create scores store
        if (!db.objectStoreNames.contains('scores')) {
          const scoresStore = db.createObjectStore('scores', { 
            keyPath: 'id', 
            autoIncrement: true 
          })
          scoresStore.createIndex('teamName', 'teamName', { unique: false })
          scoresStore.createIndex('score', 'score', { unique: false })
          scoresStore.createIndex('timestamp', 'timestamp', { unique: false })
        }
      }
    })
  }

  async saveScore(teamName, score) {
    if (!this.db) await this.init()

    const transaction = this.db.transaction(['scores'], 'readwrite')
    const store = transaction.objectStore('scores')
    
    const scoreData = {
      teamName: teamName.trim(),
      score: parseInt(score),
      timestamp: Date.now(),
      date: new Date().toISOString()
    }

    return new Promise((resolve, reject) => {
      const request = store.add(scoreData)
      
      request.onsuccess = () => {
        resolve(request.result)
      }
      
      request.onerror = () => {
        reject(request.error)
      }
    })
  }

  async getTopScores(limit = 3) {
    if (!this.db) await this.init()

    const transaction = this.db.transaction(['scores'], 'readonly')
    const store = transaction.objectStore('scores')
    
    return new Promise((resolve, reject) => {
      const request = store.getAll()
      
      request.onsuccess = () => {
        const scores = request.result
        // Sort by score descending, then by timestamp descending for ties
        scores.sort((a, b) => {
          if (b.score !== a.score) {
            return b.score - a.score
          }
          return b.timestamp - a.timestamp
        })
        resolve(scores.slice(0, limit))
      }
      
      request.onerror = () => {
        reject(request.error)
      }
    })
  }

  async getRecentScores(limit = 10) {
    if (!this.db) await this.init()

    const transaction = this.db.transaction(['scores'], 'readonly')
    const store = transaction.objectStore('scores')
    
    return new Promise((resolve, reject) => {
      const request = store.getAll()
      
      request.onsuccess = () => {
        const scores = request.result
        // Sort by timestamp descending (most recent first)
        scores.sort((a, b) => b.timestamp - a.timestamp)
        resolve(scores.slice(0, limit))
      }
      
      request.onerror = () => {
        reject(request.error)
      }
    })
  }

  async getAllScores() {
    if (!this.db) await this.init()

    const transaction = this.db.transaction(['scores'], 'readonly')
    const store = transaction.objectStore('scores')
    
    return new Promise((resolve, reject) => {
      const request = store.getAll()
      
      request.onsuccess = () => {
        resolve(request.result)
      }
      
      request.onerror = () => {
        reject(request.error)
      }
    })
  }

  async clearAllScores() {
    if (!this.db) await this.init()

    const transaction = this.db.transaction(['scores'], 'readwrite')
    const store = transaction.objectStore('scores')
    
    return new Promise((resolve, reject) => {
      const request = store.clear()
      
      request.onsuccess = () => {
        resolve()
      }
      
      request.onerror = () => {
        reject(request.error)
      }
    })
  }
}

export const gameDatabase = new GameDatabase()