# Triforce Game

A Vue.js game with separate screens for name entry (iPad) and game display (large screen), connected via Socket.IO.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start the Socket.IO server:
```bash
npm run server-dev
```

3. Start the Vue development server:
```bash
npm run dev
```

## Usage

### Routes

- **`/`** - Home page with links to both screens
- **`/name-entry`** - iPad interface for entering team names and starting games
- **`/game`** - Large screen display for gameplay

### Game Flow

1. Open `/name-entry` on iPad
2. Open `/game` on large screen  
3. Enter team name on iPad and click "BEGIN GAME"
4. Game automatically starts on large screen
5. Use A/S/D keys to control the three circles that move together
6. Collect colored circles in sequence: Blue → Yellow → Purple
7. Complete tri-forces for bonus points
8. Game ends after 60 seconds

### Admin Mode

Add `?admin` to the `/game` URL to access admin controls for:
- Game duration
- Circle timeout
- Spawn rate

### Controls

- **A** - Blue circle
- **S** - Yellow circle  
- **D** - Purple circle

### Scoring

- Blue circle: 10 points
- Yellow circle: 10 points
- Purple circle: 10 points
- Completed tri-force: 30 points

## Development

The game uses:
- Vue 3 with Vue Router
- Socket.IO for real-time communication
- Vite for development server
- Express server for Socket.IO backend

Server runs on port 3001, Vue app runs on port 3000.