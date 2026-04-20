<template>
  <div class="home">
    <div class="home-container">
      <h1 class="title">TRIFORCE CHALLENGE</h1>
      <div class="links">
        <router-link to="/name-entry" class="nav-link">
          Name Entry (iPad)
        </router-link>
        <router-link to="/game" class="nav-link">
          Game Display (Large Screen)
        </router-link>
        <router-link to="/leaderboard" class="nav-link">
          Leaderboard
        </router-link>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'HomeView'
}
</script>

<style scoped>
.home {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background: linear-gradient(135deg, #1a1a2e, #16213e);
}

.home-container {
  text-align: center;
}

.title {
  font-size: 48px;
  color: #00ffff;
  margin-bottom: 60px;
  text-shadow: 0 0 20px #00ffff;
}

.links {
  display: flex;
  flex-direction: column;
  gap: 30px;
  align-items: center;
}

.nav-link {
  display: block;
  padding: 20px 40px;
  background: rgba(0, 255, 255, 0.1);
  border: 2px solid #00ffff;
  border-radius: 10px;
  color: #00ffff;
  text-decoration: none;
  font-size: 24px;
  transition: all 0.3s;
  min-width: 300px;
}

.nav-link:hover {
  background: rgba(0, 255, 255, 0.2);
  transform: scale(1.05);
  box-shadow: 0 0 30px rgba(0, 255, 255, 0.3);
}
</style>