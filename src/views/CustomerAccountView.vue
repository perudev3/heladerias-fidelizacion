<script setup>
import {computed,onMounted,ref} from 'vue'
import {useRoute,useRouter} from 'vue-router'
import QRCode from 'qrcode'
import {customerRequest,setCustomerToken} from '../api'
import {money,dateTime,label,initial} from '../format'
import mascota from '../assets/loopi-mascota.webp'
import AppIcon from '../components/AppIcon.vue'
import BrandLogo from '../components/BrandLogo.vue'
import EmptyState from '../components/EmptyState.vue'
import StampCard from '../components/StampCard.vue'
const route=useRoute(),router=useRouter()
const loading=ref(true),error=ref(''),data=ref(null),qrImage=ref('')
const tab=ref('card')
const tabs=[{id:'card',label:'Mi tarjeta',icon:'card'},{id:'rewards',label:'Premios',icon:'gift'},{id:'activity',label:'Actividad',icon:'clock'},{id:'qr',label:'Mi QR',icon:'qr'}]
// Misma regla que usa la API al canjear: último ciclo activo o completado del programa, saldo suficiente, stock y sin canje previo en ese ciclo.
const rewards=computed(()=>(data.value?.rewards||[]).map(r=>{
 const cycle=(data.value.cycles||[]).filter(c=>c.program_id===r.program_id&&['active','completed'].includes(c.status)).sort((x,y)=>y.id-x.id)[0]
 const stamps=Number(cycle?.stamps||0),cost=Number(r.stamp_cost)
 const used=Boolean(cycle)&&(data.value.redemptions||[]).some(x=>x.reward_id===r.id&&x.cycle_id===cycle.id)
 const soldOut=r.stock!==null&&r.stock!==undefined&&Number(r.stock)<1
 return {...r,used,soldOut,ready:Boolean(cycle)&&!used&&!soldOut&&stamps>=cost,missing:Math.max(0,cost-stamps),percent:Math.min(100,Math.round(stamps/Math.max(1,cost)*100))}
}).sort((x,y)=>Number(y.ready)-Number(x.ready)||x.missing-y.missing))
const readyRewards=computed(()=>rewards.value.filter(r=>r.ready))
const nextReward=computed(()=>rewards.value.find(r=>!r.ready&&!r.used&&!r.soldOut))
const openCycles=computed(()=>(data.value?.cycles||[]).filter(c=>c.status==='active'||c.status==='completed'))
const totalStamps=computed(()=>openCycles.value.reduce((n,c)=>n+Number(c.stamps||0),0))
async function load(){
 loading.value=true;error.value=''
 try{
  data.value=await customerRequest('customer/me')
  const payload=sessionStorage.getItem('heladerias_club_customer_qr')
  if(payload)qrImage.value=await QRCode.toDataURL(payload,{width:280,margin:2})
 }catch(e){error.value=e.message||'No se pudo cargar tu cuenta.'}
 finally{loading.value=false}
}
function downloadQr(){if(!qrImage.value)return;const a=document.createElement('a');a.href=qrImage.value;a.download='mi-qr-loopi-club.png';a.click()}
async function logout(){
 try{await customerRequest('customer/logout',{method:'POST'})}catch{}
 setCustomerToken(null);sessionStorage.removeItem('heladerias_club_customer_qr')
 router.replace('/club/'+route.params.slug)
}
onMounted(load)
</script>
<template>
 <main class="club">
  <header class="club-header"><BrandLogo /><button class="button button-secondary button-small" @click="logout"><AppIcon name="logout" :size="16" />Salir</button></header>
  <EmptyState v-if="loading" loading title="Cargando tu tarjeta…" />
  <EmptyState v-else-if="error" tone="is-error" title="No pudimos abrir tu cuenta" :text="error"><button class="button button-primary" @click="load">Reintentar</button></EmptyState>
  <template v-else-if="data">
   <section class="club-hero">
    <p class="club-business"><span class="avatar">{{initial(data.business?.name)}}</span>{{data.business?.name}}</p>
    <h1>¡Hola, {{data.customer?.name?.split(' ')[0]}}!</h1>
    <div class="club-balance"><b>{{totalStamps}}</b><span>{{totalStamps===1?'sello disponible':'sellos disponibles'}}</span></div>
    <p v-if="readyRewards.length">Ya puedes canjear {{readyRewards.length===1?'un premio':readyRewards.length+' premios'}}.</p>
    <p v-else-if="nextReward">Te {{nextReward.missing===1?'falta 1 sello':'faltan '+nextReward.missing+' sellos'}} para {{nextReward.name}}.</p>
    <p v-else>Cada visita te acerca a tu próximo premio.</p>
    <img :src="mascota" alt="" class="club-mascot">
   </section>
   <nav class="club-tabs" aria-label="Secciones de tu tarjeta"><button v-for="t in tabs" :key="t.id" type="button" :class="{'is-active':tab===t.id}" :aria-current="tab===t.id?'page':undefined" @click="tab=t.id"><AppIcon :name="t.icon" /><span>{{t.label}}</span><i v-if="t.id==='rewards'&&readyRewards.length">{{readyRewards.length}}</i></button></nav>

   <section v-if="tab==='card'" class="club-section">
    <button v-if="readyRewards.length" type="button" class="celebrate" @click="tab='rewards'"><AppIcon name="gift" :size="28" /><span><strong>¡Premio desbloqueado!</strong>{{readyRewards[0].name}}: pídelo en el mostrador.</span><AppIcon name="arrow" /></button>
    <div v-if="data.cycles?.length" class="stamp-list"><StampCard v-for="cycle in data.cycles" :key="cycle.id" :cycle="cycle" /></div>
    <EmptyState v-else title="Tu tarjeta está por empezar" text="Muestra tu QR en tu próxima compra para ganar tu primer sello."><button class="button button-accent" @click="tab='qr'">Ver mi QR</button></EmptyState>
   </section>

   <section v-else-if="tab==='rewards'" class="club-section">
    <h2>Premios del club</h2>
    <ul v-if="rewards.length" class="reward-list"><li v-for="r in rewards" :key="r.id" :class="{'is-ready':r.ready}">
     <span class="reward-icon"><AppIcon name="gift" :size="24" /></span>
     <div><strong>{{r.name}}</strong><small>{{r.description||'Beneficio de tu programa'}}</small><div class="progress"><span :style="{width:r.percent+'%'}"></span></div>
      <small class="reward-state">{{r.used?'Ya canjeado en este ciclo':r.soldOut?'Agotado por ahora':r.ready?'¡Listo para canjear en el mostrador!':'Te faltan '+r.missing+' sellos'}}</small></div>
     <b>{{r.stamp_cost}}<span>sellos</span></b>
    </li></ul>
    <EmptyState v-else title="Aún no hay premios publicados" text="Tu heladería todavía no publicó recompensas. Tus sellos se siguen acumulando." />
    <h2>Premios que ya disfrutaste</h2>
    <ul v-if="data.redemptions?.length" class="list"><li v-for="r in data.redemptions" :key="r.id"><span class="avatar avatar-pink"><AppIcon name="ticket" /></span><div class="list-body"><strong>{{r.reward?.name||'Recompensa'}}</strong><small>{{dateTime(r.redeemed_at)}} · Código {{r.code}}</small></div><b class="delta minus">−{{r.stamps_spent}}</b></li></ul>
    <p v-else class="empty-line">Todavía no has canjeado recompensas.</p>
   </section>

   <section v-else-if="tab==='activity'" class="club-section">
    <h2>Tus sellos</h2>
    <ul v-if="data.movements?.length" class="list"><li v-for="m in data.movements" :key="m.id"><span class="avatar" :class="{'avatar-pink':m.stamps_delta<0}"><AppIcon :name="m.stamps_delta<0?'gift':'star'" /></span><div class="list-body"><strong>{{label(m.type)}}</strong><small>{{m.description||'—'}} · {{dateTime(m.created_at)}}</small></div><b class="delta" :class="{minus:m.stamps_delta<0}">{{m.stamps_delta>0?'+':''}}{{m.stamps_delta||0}}</b></li></ul>
    <p v-else class="empty-line">Todavía no hay movimientos.</p>
    <h2>Tus compras</h2>
    <ul v-if="data.purchases?.length" class="list"><li v-for="p in data.purchases" :key="p.id"><span class="avatar"><AppIcon name="receipt" /></span><div class="list-body"><strong>{{money(p.amount)}}</strong><small>{{p.branch?.name||'—'}} · {{dateTime(p.created_at)}}</small></div><span class="tag" :class="p.status==='reversed'?'tag-off':'tag-points'">{{p.status==='reversed'?'Anulada':'+'+p.stamps_awarded+' sellos'}}</span></li></ul>
    <p v-else class="empty-line">Aún no tienes compras.</p>
   </section>

   <section v-else class="club-section club-qr">
    <h2>Tu código personal</h2>
    <template v-if="qrImage"><p class="muted">Muéstralo al personal antes de registrar tu compra.</p><img class="qr-image" :src="qrImage" alt="Tu código QR personal"><strong>{{data.customer?.name}}</strong><small class="muted">{{data.customer?.phone}}</small><button class="button button-primary button-block" @click="downloadQr"><AppIcon name="download" />Descargar mi QR</button></template>
    <EmptyState v-else title="Tu QR no está en este navegador" text="Cierra sesión y vuelve a ingresar con tu teléfono para generarlo." />
   </section>
   <p class="hint center">Tu tarjeta es personal y solo funciona en {{data.business?.name}}.</p>
  </template>
 </main>
</template>
