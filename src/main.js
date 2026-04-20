import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'

import HomeView from './views/HomeView.vue'
import NameEntryView from './views/NameEntryView.vue'
import GameView from './views/GameView.vue'
import LeaderboardView from './views/LeaderboardView.vue'

const routes = [
  { path: '/', component: HomeView },
  { path: '/name-entry', component: NameEntryView },
  { path: '/game', component: GameView },
  { path: '/leaderboard', component: LeaderboardView }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

const app = createApp(App)
app.use(router)
app.mount('#app')