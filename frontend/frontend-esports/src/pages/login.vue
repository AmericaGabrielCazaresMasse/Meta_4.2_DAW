<script setup>
  import { ref } from 'vue'
  import { useRouter } from 'vue-router'
  import { login } from '@/services/auth'
  import { ApiError } from '@/services/api'

  const router = useRouter()

  const form = ref(null)
  const username = ref('')
  const password = ref('')
  const cargando = ref(false)
  const error = ref('')

  const reglaUsuario = [(v) => !!v?.trim() || 'Debes ingresar tu usuario']
  const reglaPassword = [(v) => !!v || 'Debes ingresar tu contraseña']

  async function entrar () {
    error.value = ''
    const resultado = await form.value?.validate()
    if (!resultado?.valid) return

    cargando.value = true
    try {
      await login(username.value.trim(), password.value)
      router.push('/')
    } catch (e) {
      if (e instanceof ApiError) {
        error.value = e.status === 401 ? 'Usuario o contraseña incorrectos' : e.message
      } else {
        error.value = 'Ocurrió un error inesperado'
      }
    } finally {
      cargando.value = false
    }
  }
</script>

<template>
  <v-container class="fill-height d-flex align-center justify-center">
    <v-card class="esports-card mx-auto" width="420">
      <v-sheet
        class="pa-6 text-center"
        color="transparent"
        style="background: linear-gradient(135deg, #091428, #0A3049); border-bottom: 2px solid #C8AA6E;"
      >
        <v-avatar class="mb-3" color="primary" size="64">
          <v-icon color="#091428" icon="mdi-shield-crown" size="36" />
        </v-avatar>
        <div class="text-headline-small font-weight-medium text-primary">
          Inicia sesión
        </div>
        <div class="text-body-2 text-medium-emphasis mt-1">
          Acceso de administrador · Rosters eSports
        </div>
      </v-sheet>

      <v-card-text class="pa-6">
        <v-form ref="form" @submit.prevent="entrar">
          <v-text-field
            v-model="username"
            autocomplete="username"
            label="Usuario"
            prepend-inner-icon="mdi-account"
            :rules="reglaUsuario"
          />

          <v-text-field
            v-model="password"
            autocomplete="current-password"
            label="Contraseña"
            prepend-inner-icon="mdi-lock"
            :rules="reglaPassword"
            type="password"
          />

          <v-alert
            v-if="error"
            class="mb-2"
            density="compact"
            type="error"
            variant="tonal"
          >
            {{ error }}
          </v-alert>

          <v-btn
            block
            class="mt-2"
            color="primary"
            :loading="cargando"
            type="submit"
          >
            Entrar
          </v-btn>

          <v-btn block class="mt-2" to="/" variant="text">
            Volver como visitante
          </v-btn>
        </v-form>
      </v-card-text>
    </v-card>
  </v-container>
</template>
