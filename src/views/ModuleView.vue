<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
const route = useRoute()
const modules = {
  programas: ['Programas de fidelización', 'Configura las reglas de acumulación y las metas de tus clientes.'],
  tarjetas: ['Tarjetas y ciclos', 'Consulta los ciclos, sellos y saldos de fidelización.'],
  clientes: ['Clientes', 'Administra los clientes registrados en tus negocios.'],
  compras: ['Compras y movimientos', 'Registra compras elegibles y consulta el historial de movimientos.'],
  recompensas: ['Recompensas', 'Configura beneficios y gestiona los canjes.'],
  sucursales: ['Sucursales', 'Administra los locales de cada negocio.'],
  personal: ['Personal', 'Gestiona administradores y colaboradores.'],
  configuracion: ['Configuración', 'Administra los datos y preferencias de tu negocio.'],
}
const current = computed(() => modules[route.params.module] || ['Módulo', ''])
</script>

<template>
  <section class="page-content">
    <div class="page-heading"><div><span class="eyebrow">GESTIÓN DE HELADERÍA CLUB</span><h1>{{ current[0] }}<span>.</span></h1><p>{{ current[1] }}</p></div></div>
    <div class="state-card module-unavailable"><div class="module-icon">⌁</div><span class="eyebrow">MÓDULO PENDIENTE DE API</span><h2>Este módulo aún no está habilitado</h2><p>La API actual todavía no expone operaciones para {{ current[0].toLowerCase() }}. Para evitar guardar información incompleta o mostrar datos ficticios, esta sección permanecerá deshabilitada hasta implementar y probar sus endpoints.</p><RouterLink class="secondary-button link-button" to="/panel">Volver al resumen</RouterLink></div>
  </section>
</template>
