<template>
  <v-app>
    <v-app-bar class="esports-appbar" color="surface" flat>
      <v-icon class="ml-2 mr-1" color="primary" icon="mdi-trophy" />
      <v-app-bar-title>{{ auth.usuario ? 'Rosters eSports · Admin' : 'Rosters eSports' }}</v-app-bar-title>
      <v-btn to="/jugadores">Jugadores</v-btn>
      <v-btn to="/rosters">Rosters</v-btn>
      <v-spacer />
      <template v-if="auth.usuario">
        <v-chip class="mr-3" color="primary" prepend-icon="mdi-shield-crown" variant="tonal">
          {{ auth.usuario.username }}
        </v-chip>
        <v-btn data-testid="btn-salir" variant="outlined" class="mr-2" @click="salir">Salir</v-btn>
      </template>
      <v-btn v-else color="primary" data-testid="btn-login" to="/login" variant="elevated" class="mr-2">
        Iniciar sesión
      </v-btn>
    </v-app-bar>

    <v-main>
      <router-view />
    </v-main>
  </v-app>
</template>

<script setup>
  import { useRouter } from 'vue-router'
  import { auth, logout } from '@/services/auth'

  const router = useRouter()

  async function salir () {
    await logout()
    router.push('/')
  }
</script>

<style>
  .esports-appbar {
    border-bottom: 2px solid #C8AA6E;
  }

  .esports-hero {
    background: linear-gradient(135deg, #091428 0%, #0A3049 55%, #12334E 100%);
    border: 1px solid rgba(200, 170, 110, 0.45);
    border-radius: 16px;
  }

  .esports-banner {
    background:
      radial-gradient(circle at 85% 20%, rgba(200, 170, 110, 0.22) 0%, rgba(200, 170, 110, 0) 45%),
      linear-gradient(135deg, #091428 0%, #0A3049 55%, #12334E 100%);
    border: 1px solid rgba(200, 170, 110, 0.6);
    box-shadow: 0 10px 32px rgba(0, 0, 0, 0.45);
  }

  .esports-banner-icon {
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 148px;
    height: 148px;
    border: 1px solid rgba(200, 170, 110, 0.55);
    border-radius: 50%;
    background: rgba(200, 170, 110, 0.1);
  }

  .esports-card {
    border: 1px solid rgba(200, 170, 110, 0.35);
    transition: transform 0.15s ease, border-color 0.15s ease;
  }

  .esports-card:hover {
    border-color: #C8AA6E;
    transform: translateY(-2px);
  }

  .esports-gold-rule {
    width: 72px;
    height: 3px;
    background: #C8AA6E;
    border-radius: 2px;
  }

  .esports-table thead th {
    color: #C8AA6E !important;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    font-size: 0.78rem !important;
  }
</style>
