 <script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { apiRequest, setAccessToken } from '../api'

const router = useRouter()
const loading = ref(true)
const error = ref('')
const profile = ref(null)
const businesses = ref([])
const apiOnline = ref(false)

async function loadAccount() {
  loading.value = true
  error.value = ''
  try {
    const [me] = await Promise.all([apiRequest('me'), apiRequest('health')])
    profile.value = me.user
    businesses.value = me.businesses || []
    apiOnline.value = true
  } catch (err) {
    if (err.status === 401) {
      setAccessToken(null)
      router.replace('/login')
      return
    }
    error.value = err.message || 'No se pudo cargar la información de tu cuenta.'
  } finally {
    loading.value = false
  }
}
onMounted(loadAccount)
</script>

<template>
  <section class="page-content">
    <div class="page-heading"><div><span class="eyebrow">PANEL DE ADMINISTRACIÓN</span><h1>Hola, {{ profile?.name?.split(' ')[0] || 'bienvenido' }}<span>.</span></h1><p>Esta es la información disponible de tu cuenta.</p></div><span class="status-pill" :class="apiOnline ? 'status-ok' : 'status-wait'"><i></i>{{ apiOnline ? 'API conectada' : 'Comprobando API' }}</span></div>
    <div v-if="loading" class="state-card"><span class="loader"></span><strong>Cargando tu cuenta…</strong><p>Estamos consultando la información del servidor.</p></div>
    <div v-else-if="error" class="state-card state-error"><strong>No pudimos cargar tu cuenta</strong><p>{{ error }}</p><button class="secondary-button" @click="loadAccount">Reintentar</button></div>
    <template v-else-if="profile">
      <div class="welcome-card"><div class="welcome-icon">✳</div><div><span class="eyebrow">CUENTA AUTENTICADA</span><h2>{{ profile.name }}</h2><p>{{ profile.email || profile.phone || 'Sin correo o teléfono registrado' }}</p></div><span class="role-tag">{{ profile.is_superadmin ? 'Superadministrador' : profile.role }}</span></div>
      <div class="section-title"><h2>Tu espacio de trabajo</h2><p>Información devuelta por la API.</p></div>
      <div class="account-grid">
        <article class="account-card"><span class="account-icon">⌂</span><div><small>NEGOCIOS ASOCIADOS</small><strong>{{ profile.is_superadmin ? 'Acceso global' : businesses.length }}</strong><p>{{ profile.is_superadmin ? 'Cuenta principal de la plataforma' : 'Negocios vinculados a tu usuario' }}</p></div></article>
        <article class="account-card"><span class="account-icon">♙</span><div><small>TIPO DE CUENTA</small><strong>{{ profile.is_superadmin ? 'Administrador' : profile.role }}</strong><p>Rol informado por el servidor</p></div></article>
      </div>
      <div v-if="businesses.length" class="section-title"><h2>Negocios asociados</h2><p>Negocios a los que tienes acceso.</p></div>
      <div v-if="businesses.length" class="business-list"><article v-for="business in businesses" :key="business.id"><span class="business-avatar">{{ business.name?.slice(0,1)?.toUpperCase() || 'H' }}</span><div><strong>{{ business.name }}</strong><small>{{ business.legal_name || business.slug || 'Cuenta de negocio' }}</small></div><span class="business-status">{{ business.status || 'Activo' }}</span></article></div>
      <div class="notice-card"><span class="notice-icon">i</span><div><strong>La plataforma está en fase de conexión de módulos</strong><p>El inicio de sesión y la consulta de tu cuenta ya utilizan la API. Los módulos de programas, clientes, tarjetas, compras, recompensas, sucursales y personal requieren completar sus servicios en el backend antes de habilitar operaciones reales. No se muestran cifras inventadas.</p></div></div>
    </template>
  </section>
</template>
