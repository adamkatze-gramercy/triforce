import express from 'express'
import { createServer } from 'http'
import { Server } from 'socket.io'
import cors from 'cors'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const server = createServer(app)

// Configure CORS for both Express and Socket.IO
const allowedOrigins = process.env.NODE_ENV === 'production' 
  ? true // Allow all origins in production
  : ["http://localhost:3000", "http://127.0.0.1:3000"]

app.use(cors({
  origin: allowedOrigins,
  credentials: true
}))
app.use(express.json())

// Serve static files from the dist directory
app.use(express.static(path.join(__dirname, 'dist')))

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() })
})

const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ["GET", "POST"],
    credentials: true
  },
  allowEIO3: true
})

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id)
  
  socket.on('start-game', (data) => {
    console.log('Game start request:', data)
    // Broadcast to all connected clients (the game display)
    io.emit('game-start', data)
  })
  
  socket.on('end-game', (data) => {
    console.log('Game end request:', data)
    // Broadcast to all connected clients (the game display)
    io.emit('end-game', data)
  })
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id)
  })
})

// Catch-all handler for Vue Router (SPA) - handle all non-API routes
app.use((req, res, next) => {
  // Skip API routes, static files, and files with extensions
  if (req.path.startsWith('/api') || req.path.startsWith('/static') || req.path.includes('.')) {
    return next()
  }
  // Serve Vue app for all other routes
  res.sendFile(path.join(__dirname, 'dist', 'index.html'))
})

const PORT = process.env.PORT || 3001

server.listen(PORT, () => {
  console.log(`Socket server running on port ${PORT}`)
})