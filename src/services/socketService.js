import { io } from 'socket.io-client'
import { ref, reactive } from 'vue'

class SocketService {
  constructor() {
    this.socket = null
    this.isConnected = ref(false)
    this.listeners = reactive({})
  }

  connect(url) {
    if (this.socket) {
      return this.socket
    }

    // Auto-detect environment - production vs development
    if (!url) {
      const isProduction = window.location.hostname !== 'localhost'
      url = isProduction ? window.location.origin : 'http://localhost:3001'
      console.log('Socket connecting to:', url, '(production:', isProduction + ')')
    }

    this.socket = io(url, {
      withCredentials: true,
      transports: ['websocket', 'polling']
    })

    this.socket.on('connect', () => {
      this.isConnected.value = true
    })

    this.socket.on('disconnect', () => {
      this.isConnected.value = false
    })

    this.socket.on('connect_error', (error) => {
      this.isConnected.value = false
      console.error('Socket connection error:', error)
    })


    return this.socket
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect()
      this.socket = null
      this.isConnected.value = false
    }
  }

  emit(event, data) {
    if (this.socket) {
      this.socket.emit(event, data)
    }
  }

  on(event, callback) {
    if (this.socket) {
      this.socket.on(event, callback)
    }
  }

  off(event, callback) {
    if (this.socket) {
      this.socket.off(event, callback)
    }
  }

  // Game-specific methods
  startGame(teamName) {
    this.emit('start-game', {
      teamName: teamName.trim(),
      timestamp: Date.now()
    })
  }

  endGame(teamName) {
    this.emit('end-game', {
      teamName: teamName.trim(),
      timestamp: Date.now()
    })
  }

  onGameStart(callback) {
    this.on('game-start', callback)
  }

  offGameStart(callback) {
    this.off('game-start', callback)
  }

}

// Create singleton instance
export const socketService = new SocketService()

// Composable for Vue components
export function useSocket() {
  return {
    socket: socketService.socket,
    isConnected: socketService.isConnected,
    connect: socketService.connect.bind(socketService),
    disconnect: socketService.disconnect.bind(socketService),
    emit: socketService.emit.bind(socketService),
    on: socketService.on.bind(socketService),
    off: socketService.off.bind(socketService),
    startGame: socketService.startGame.bind(socketService),
    endGame: socketService.endGame.bind(socketService),
    onGameStart: socketService.onGameStart.bind(socketService),
    offGameStart: socketService.offGameStart.bind(socketService)
  }
}