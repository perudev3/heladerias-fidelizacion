<script setup>
import { computed, ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { apiRequest, setAccessToken } from './api'

const route = useRoute()
const router = useRouter()
const menuOpen = ref(false)
const isSuperAdmin = ref(false)
const isSuperAdmin = ref(false)
const signingOut = ref(false)
const navigation = [
  { label: 'Resumen', path: '/panel', icon: '▦' },
  { label: 'Negocios', path: '/panel/negocios', icon: '⌂', superadmin: true },
  { label: 'Negocios', path: '/panel/negocios', icon: '⌂', superadmin: true },
  { label: 'Programas', path: '/panel/programas', icon: '✳' },
  { label: 'Tarjetas', path: '/panel/tarjetas', icon: '▤' },
  { label: 'Clientes', path: '/panel/clientes', icon: '♙' },
  { label: 'Compras', path: '/panel/compras', icon: '↗' },
  { label: 'Recompensas', path: '/panel/recompensas', icon: '◇' },
  { label: 'Canjes', path: '/panel/canjes', icon: '✓' },
  { label: 'Sucursales', path: '/panel/sucursales', icon: '⌖' },
  { label: 'Personal', path: '/panel/personal', icon: '♧' },
  { label: 'Configuración', path: '/panel/configuracion', icon: '⚙' },
]
const activeLabel = computed(() => navigation.find(item => item.path === route.path)?.label || 'Panel')
onMounted(async () => { try { const me = await apiRequest('me'); isSuperAdmin.value = Boolean(me.user?.is_superadmin) } catch {} })
onMounted(async () => { try { const me = await apiRequest('me'); isSuperAdmin.value = Boolean(me.user?.is_superadmin) } catch {} })

async function logout() {
  if (signingOut.value) return
  signingOut.value = true
  try {
    await apiRequest('auth/logout', { method: 'POST' })
  } catch {
    // El token se elimina localmente aunque el servidor no responda.
  } finally {
    setAccessToken(null)
    signingOut.value = false
    menuOpen.value = false
    router.replace({ name: 'login' })
  }
}
</script>

<template>
  <router-view v-if="route.name === 'login'" />
  <div v-else class="app-shell">
    <div v-if="menuOpen" class="mobile-scrim" @click="menuOpen = false"></div>
    <aside class="sidebar" :class="{ 'sidebar-open': menuOpen }">
      <RouterLink to="/panel" class="brand" @click="menuOpen = false">
        <span class="brand-mark">✳</span>
        <span><strong>heladería<span>club</span></strong><small>FIDELIZACIÓN DIGITAL</small></span>
      </RouterLink>
      <div class="sidebar-caption">MENÚ PRINCIPAL</div>
      <nav class="main-nav">
        <RouterLink v-for="item in navigation.filter(item => !item.superadmin || isSuperAdmin)" :key="item.path" :to="item.path" class="nav-link" active-class="nav-active" :exact-active-class="item.path === '/panel' ? 'nav-active' : ''" @click="menuOpen = false">
          <span class="nav-icon">{{ item.icon }}</span>{{ item.label }}
        </RouterLink>
      </nav>
      <div class="sidebar-bottom">
        <div class="support-card"><strong>Centro de ayuda</strong><p>¿Necesitas ayuda con tu cuenta?</p><a href="mailto:soporte@heladeriaclub.pe">Contactar soporte ↗</a></div>
        <button class="logout-button" :disabled="signingOut" @click="logout"><span>↪</span>{{ signingOut ? 'Cerrando sesión…' : 'Cerrar sesión' }}</button>
      </div>
    </aside>
    <main class="main-area">
      <header class="topbar">
        <button class="menu-toggle" aria-label="Abrir menú" @click="menuOpen = !menuOpen">☰</button>
        <div class="breadcrumb">Heladería Club <span>/</span> <strong>{{ activeLabel }}</strong></div>
        <div class="secure-label"><span></span> Sesión protegida</div>
      </header>
      <router-view />
    </main>
  </div>
</template>
