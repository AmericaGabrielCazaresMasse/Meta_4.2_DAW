<script setup>
  import { auth } from '@/services/auth'
</script>

<template>
  <v-container class="py-8" style="max-width: 900px;">
    <v-sheet class="esports-hero esports-banner pa-6 pa-md-10 mb-6" rounded="lg">
      <div class="d-flex align-center ga-6">
        <div class="flex-grow-1">
          <v-chip class="mb-3" color="primary" prepend-icon="mdi-gamepad-variant" size="small" variant="tonal">
            League of Legends · Temporada 2026
          </v-chip>
          <h1 class="text-h3 mb-2 text-primary">Rosters eSports</h1>
          <div class="esports-gold-rule mb-4" />
          <p class="text-medium-emphasis mb-0">
            Consulta los jugadores y los rosters de League of Legends.
            Arma tu quinteto titular y compite con los mejores.
          </p>
        </div>
        <div class="esports-banner-icon d-none d-md-flex">
          <v-icon color="primary" icon="mdi-trophy" size="96" />
        </div>
      </div>
    </v-sheet>

    <v-alert v-if="auth.usuario" class="mb-6" color="primary" type="info" variant="tonal">
      Sesión iniciada como <strong>{{ auth.usuario.username }}</strong>: puedes crear,
      editar y eliminar jugadores y rosters.
    </v-alert>
    <v-alert v-else class="mb-6" color="secondary" type="info" variant="tonal">
      Estás navegando como visitante: puedes ver jugadores y rosters, pero para
      modificarlos necesitas
      <router-link to="/login">iniciar sesión</router-link>.
    </v-alert>

    <v-row>
      <v-col cols="12" sm="6">
        <v-card
          class="esports-card pa-2"
          prepend-icon="mdi-account-group"
          to="/jugadores"
          title="Jugadores"
          :subtitle="auth.usuario ? 'Crear, editar y eliminar jugadores' : 'Ver la lista de jugadores'"
        >
          <template #append>
            <v-icon color="primary" icon="mdi-arrow-right" />
          </template>
        </v-card>
      </v-col>
      <v-col cols="12" sm="6">
        <v-card
          class="esports-card pa-2"
          prepend-icon="mdi-trophy"
          to="/rosters"
          title="Rosters"
          :subtitle="auth.usuario ? 'Armar rosters y asignar jugadores' : 'Ver los rosters y sus jugadores'"
        >
          <template #append>
            <v-icon color="primary" icon="mdi-arrow-right" />
          </template>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>
