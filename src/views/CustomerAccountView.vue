<script setup>
import {onMounted,ref} from 'vue'
import {useRoute,useRouter} from 'vue-router'
import QRCode from 'qrcode'
import {customerRequest,setCustomerToken} from '../api'
const route=useRoute(),router=useRouter()
const loading=ref(true),error=ref(''),data=ref(null),qrImage=ref('')
const money=v=>new Intl.NumberFormat('es-PE',{style:'currency',currency:'PEN'}).format(Number(v||0))
async function load(){
 loading.value=true;error.value=''
 try{
  data.value=await customerRequest('customer/me')
  const payload=sessionStorage.getItem('heladerias_club_customer_qr')
  if(payload)qrImage.value=await QRCode.toDataURL(payload,{width:280,margin:2})
 }catch(e){error.value=e.message||'No se pudo cargar tu cuenta.'}
 finally{loading.value=false}
}
function downloadQr(){if(!qrImage.value)return;const a=document.createElement('a');a.href=qrImage.value;a.download='mi-qr-heladeria-club.png';a.click()}
async function logout(){
 try{await customerRequest('customer/logout',{method:'POST'})}catch{}
 setCustomerToken(null);sessionStorage.removeItem('heladerias_club_customer_qr')
 router.replace('/club/'+route.params.slug)
}
onMounted(load)
</script>
<template>
 <main class="customer-account-page">
  <header class="customer-account-header"><div class="mobile-login-brand"><span class="brand-mark">✳</span><strong>heladería<span>club</span></strong></div><button class="secondary-button" @click="logout">Cerrar sesión</button></header>
  <section v-if="loading" class="customer-account-card"><span class="loader"></span><strong>Cargando tu tarjeta…</strong></section>
  <section v-else-if="error" class="customer-account-card"><h1>No pudimos abrir tu cuenta</h1><p>{{error}}</p><button class="primary-button" @click="load">Reintentar</button></section>
  <template v-else-if="data">
   <section class="customer-account-hero"><span class="eyebrow">TU CUENTA DE FIDELIZACIÓN</span><h1>¡Hola, {{data.customer?.name}}!</h1><p>{{data.business?.name}} · {{data.customer?.phone}}</p></section>
   <div class="customer-account-grid">
    <section class="customer-account-card customer-qr-card"><span class="eyebrow">TU CÓDIGO PERSONAL</span><img v-if="qrImage" :src="qrImage" alt="Tu código QR personal"><p>Muéstralo al personal antes de registrar tu compra.</p><button class="primary-button" @click="downloadQr">Descargar mi QR</button></section>
    <section class="customer-account-card"><span class="eyebrow">TUS CICLOS</span><div v-if="data.cycles?.length" class="customer-cycle-list"><article v-for="cycle in data.cycles" :key="cycle.id"><div><strong>{{cycle.program?.name||'Programa de sellos'}}</strong><small>Ciclo {{cycle.cycle_number}} · {{cycle.status==='active'?'En curso':cycle.status==='completed'?'Completado':cycle.status}}</small></div><b>{{cycle.stamps}} sellos</b><div class="customer-progress-bar"><span :style="{width:Math.min(100,(cycle.stamps/Math.max(1,cycle.program?.stamps_per_reward||10))*100)+'%'}"></span></div><small>Saldo acumulado: {{money(cycle.remainder_amount)}}</small></article></div><div v-else class="empty-inline">Aún no tienes ciclos activos. Realiza tu primera compra para comenzar.</div></section>
   </div>
   <section class="customer-account-card"><div class="panel-heading"><div><span class="eyebrow">MOVIMIENTOS</span><h2>Tu historial de sellos</h2></div></div><div v-if="data.movements?.length" class="data-table-wrap"><table class="data-table"><thead><tr><th>Movimiento</th><th>Sellos</th><th>Detalle</th><th>Fecha</th></tr></thead><tbody><tr v-for="m in data.movements" :key="m.id"><td>{{m.type}}</td><td>{{m.stamps_delta>0?'+':''}}{{m.stamps_delta||0}}</td><td>{{m.description||'—'}}</td><td>{{new Date(m.created_at).toLocaleString('es-PE')}}</td></tr></tbody></table></div><div v-else class="empty-inline">Todavía no hay movimientos.</div></section>
   <section class="customer-account-card"><div class="panel-heading"><div><span class="eyebrow">COMPRAS</span><h2>Compras registradas</h2></div></div><div v-if="data.purchases?.length" class="data-table-wrap"><table class="data-table"><thead><tr><th>Fecha</th><th>Sucursal</th><th>Importe</th><th>Sellos</th></tr></thead><tbody><tr v-for="p in data.purchases" :key="p.id"><td>{{new Date(p.created_at).toLocaleString('es-PE')}}</td><td>{{p.branch?.name||'—'}}</td><td>{{money(p.amount)}}</td><td>{{p.stamps_awarded}}</td></tr></tbody></table></div><div v-else class="empty-inline">Aún no tienes compras.</div></section>
   <section class="customer-account-card"><div class="panel-heading"><div><span class="eyebrow">TUS CANJES</span><h2>Recompensas utilizadas</h2></div></div><div v-if="data.redemptions?.length" class="data-table-wrap"><table class="data-table"><thead><tr><th>Recompensa</th><th>Sellos</th><th>Código</th><th>Fecha</th></tr></thead><tbody><tr v-for="r in data.redemptions" :key="r.id"><td>{{r.reward?.name||'Recompensa'}}</td><td>{{r.stamps_spent}}</td><td>{{r.code}}</td><td>{{new Date(r.redeemed_at).toLocaleString('es-PE')}}</td></tr></tbody></table></div><div v-else class="empty-inline">Todavía no has canjeado recompensas.</div></section>
   <section class="customer-account-card"><div class="panel-heading"><div><span class="eyebrow">BENEFICIOS</span><h2>Recompensas disponibles</h2></div></div><div v-if="data.rewards?.length" class="customer-reward-grid"><article v-for="r in data.rewards" :key="r.id"><strong>{{r.name}}</strong><p>{{r.description||'Beneficio de tu programa'}}</p><span>{{r.stamp_cost}} sellos</span></article></div><div v-else class="empty-inline">Tu heladería aún no publicó recompensas.</div></section>
   <p class="customer-account-foot">Tu tarjeta es personal y solo funciona en {{data.business?.name}}.</p>
  </template>
 </main>
</template>
