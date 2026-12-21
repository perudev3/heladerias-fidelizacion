<script setup>
import mascota from '../assets/loopi-mascota.webp'
defineProps({ title: { type: String, required: true }, text: { type: String, default: '' }, loading: Boolean, tone: { type: String, default: '' } })
</script>
<template>
  <div class="empty-state" :class="[tone, { 'is-loading': loading }]" :role="loading ? 'status' : undefined">
    <img :src="mascota" alt="" width="335" height="243">
    <strong>{{ title }}</strong>
    <p v-if="text">{{ text }}</p>
    <slot />
  </div>
</template>
