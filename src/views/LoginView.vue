<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { apiRequest, setAccessToken } from '../api'

const router = useRouter()
const login = ref('')
const password = ref('')
const showPassword = ref(false)
const loading = ref(false)
const error = ref('')

async function submit() {
  error.value = ''
  if (!login.value.trim() || !password.value) {
    error.value = 'Ingresa tu correo o teléfono y tu contraseña.'
    return
  }
  loading.value = true
  try {
    const result = await apiRequest('auth/login', {
      method: 'POST',
      body: JSON.stringify({ login: login.value.trim(), password: password.value, device_name: 'Heladeria Club Web' }),
    })
    if (!result.access_token) throw new Error('La API no devolvió un token de acceso.')
    setAccessToken(result.access_token)
    sessionStorage.setItem('heladerias_club_user', JSON.stringify(result.user || {}))
    await router.replace('/panel')
  } catch (err) {
    error.value = err.status === 422 ? 'Credenciales incorrectas o cuenta inactiva.' : (err.message || 'No fue posible iniciar sesión.')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <main class="login-page">
    <section class="login-aside">
      <div class="login-brand"><span class="brand-mark">✳</span><span><strong>heladería<span>club</span></strong><small>FIDELIZACIÓN DIGITAL</small></span></div>
      <div class="login-message"><span class="eyebrow">UNA FORMA MÁS DULCE DE CRECER</span><h1>Haz que cada visita cuente<span>.</span></h1><p>Administra la fidelización de tu heladería desde un solo lugar.</p><div class="login-decoration"><span>✳</span><span>♡</span><span>✦</span></div></div>
      <small class="login-copyright">© 2026 Heladería Club</small>
    </section>
    <section class="login-content">
      <div class="login-card">
        <div class="mobile-login-brand"><span class="brand-mark">✳</span><strong>heladería<span>club</span></strong></div>
        <span class="eyebrow">BIENVENIDO DE NUEVO</span>
        <h2>Iniciar sesión</h2>
        <p class="login-subtitle">Ingresa a tu cuenta para continuar.</p>
        <form @submit.prevent="submit">
          <label for="login">Correo electrónico o teléfono</label>
          <input id="login" v-model.trim="login" type="text" autocomplete="username" placeholder="tu@heladeria.com" :disabled="loading" required>
          <div class="password-label"><label for="password">Contraseña</label></div>
          <div class="password-wrap"><input id="password" v-model="password" :type="showPassword ? 'text' : 'password'" autocomplete="current-password" placeholder="Tu contraseña" :disabled="loading" required><button type="button" @click="showPassword = !showPassword">{{ showPassword ? 'Ocultar' : 'Mostrar' }}</button></div>
          <div v-if="error" class="form-error" role="alert">{{ error }}</div>
          <button class="login-submit" type="submit" :disabled="loading">{{ loading ? 'Verificando acceso…' : 'Ingresar a mi cuenta' }} <span>→</span></button>
        </form>
        <p class="login-footnote">Acceso exclusivo para administradores y personal autorizado.</p>
      </div>
    </section>
  </main>
</template>
