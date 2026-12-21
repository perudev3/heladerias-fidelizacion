<script setup>
import { computed } from 'vue'
import AppIcon from './AppIcon.vue'
const props = defineProps({ cycle: { type: Object, required: true } })
const goal = computed(() => Math.max(1, Number(props.cycle.program?.stamps_per_reward || 10)))
const stamps = computed(() => Number(props.cycle.stamps || 0))
// Se dibujan como máximo 30 casillas; la barra y el contador muestran el total real.
const slots = computed(() => Math.min(30, goal.value))
const percent = computed(() => Math.min(100, Math.round(stamps.value / goal.value * 100)))
const missing = computed(() => Math.max(0, goal.value - stamps.value))
const statusLabel = computed(() => ({ active: 'En curso', completed: 'Completado' }[props.cycle.status] || props.cycle.status))
const balance = computed(() => new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(Number(props.cycle.remainder_amount || 0)))
</script>
<template>
  <article class="stamp-card" :class="{ 'is-complete': cycle.status === 'completed' }">
    <header>
      <div><strong>{{ cycle.program?.name || 'Programa de sellos' }}</strong><small>Ciclo {{ cycle.cycle_number }} · {{ statusLabel }}</small></div>
      <b class="stamp-count">{{ stamps }}<span>/{{ goal }}</span></b>
    </header>
    <div class="stamp-grid" role="img" :aria-label="stamps + ' de ' + goal + ' sellos'">
      <span v-for="n in slots" :key="n" :class="{ filled: n <= stamps }" :style="{ '--i': n }"><AppIcon v-if="n <= stamps" name="star" /><template v-else>{{ n }}</template></span>
    </div>
    <div class="progress"><span :style="{ width: percent + '%' }"></span></div>
    <p class="stamp-message">{{ missing ? (missing === 1 ? '¡Solo te falta 1 sello!' : 'Faltan ' + missing + ' sellos para completar') : '¡Tarjeta completada! Disfruta tu premio.' }}</p>
    <footer><span>Saldo para el próximo sello</span><strong>{{ balance }}</strong></footer>
  </article>
</template>
