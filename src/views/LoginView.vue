<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { apiRequest, setAccessToken } from '../api'
import BrandLogo from '../components/BrandLogo.vue'
import AppIcon from '../components/AppIcon.vue'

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
      <h1>Cada visita<br>los trae <em>de vuelta.</em></h1>
      <p>Administra los sellos, premios y clientes de tu heladería desde un solo lugar.</p>
      <ol class="loop-steps">
        <li><span><AppIcon name="pin" /></span><div><strong>Visita</strong><small>Tu cliente muestra su QR en el mostrador.</small></div></li>
        <li><span><AppIcon name="star" /></span><div><strong>Acumula</strong><small>Cada compra suma sellos a su tarjeta.</small></div></li>
        <li><span><AppIcon name="gift" /></span><div><strong>Disfruta</strong><small>Canjea su premio y vuelve a empezar.</small></div></li>
      </ol>
      <small class="login-copyright">© 2026 LOOPI CLUB</small>
    </section>
    <section class="login-content">
      <div class="login-card">
        <BrandLogo />
        <h2>Iniciar sesión</h2>
        <p class="muted">Ingresa a tu cuenta para continuar.</p>
        <form class="form" @submit.prevent="submit">
          <label for="login">Correo electrónico o teléfono
            <input id="login" v-model.trim="login" type="text" autocomplete="username" placeholder="tu@heladeria.com" :disabled="loading" required></label>
          <label for="password">Contraseña
            <span class="input-action"><input id="password" v-model="password" :type="showPassword ? 'text' : 'password'" autocomplete="current-password" placeholder="Tu contraseña" :disabled="loading" required><button type="button" @click="showPassword = !showPassword">{{ showPassword ? 'Ocultar' : 'Mostrar' }}</button></span></label>
          <div v-if="error" class="alert alert-error" role="alert">{{ error }}</div>
          <button class="button button-primary button-block" type="submit" :disabled="loading">{{ loading ? 'Verificando acceso…' : 'Ingresar a mi cuenta' }}</button>
        </form>
        <p class="hint center">Acceso exclusivo para administradores y personal autorizado.</p>
      </div>
    </section>
  </main>
</template>
