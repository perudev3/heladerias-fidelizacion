<script setup>
import {computed,onMounted,ref} from 'vue'
import QRCode from 'qrcode'
import {apiRequest} from '../api'
import EmptyState from '../components/EmptyState.vue'
import AppIcon from '../components/AppIcon.vue'
import mascota from '../assets/loopi-mascota.webp'
import BrandLogo from '../components/BrandLogo.vue'
const loading=ref(true),error=ref(''),business=ref(null),qr=ref(''),copied=ref(false),presenting=ref(false)
const canNativeShare=Boolean(navigator.share)
async function nativeShare(){try{await navigator.share({title:business.value.name,text:'Únete al programa de fidelización de '+business.value.name,url:link.value})}catch{}}
const link=computed(()=>business.value?window.location.origin+'/club/'+business.value.slug:'')
async function load(){loading.value=true;error.value='';try{business.value=await apiRequest('business/profile');qr.value=await QRCode.toDataURL(link.value,{width:360,margin:2,errorCorrectionLevel:'H'})}catch(e){error.value=e.message||'No se pudo generar el QR de afiliación.'}finally{loading.value=false}}
async function copy(){try{await navigator.clipboard.writeText(link.value);copied.value=true;setTimeout(()=>copied.value=false,2200)}catch{error.value='No se pudo copiar automáticamente. Copia el enlace manualmente.'}}
function download(){const a=document.createElement('a');a.href=qr.value;a.download='loopi-club-qr-'+business.value.slug+'.png';a.click()}
function share(){window.open('https://wa.me/?text='+encodeURIComponent('¡Únete al programa de fidelización de '+business.value.name+'! Regístrate aquí: '+link.value),'_blank','noopener')}
onMounted(load)
</script>
<template><section class="page-content">
 <div class="page-heading"><div><h1>Invita a tus clientes</h1><p>Muestra el QR en tu mostrador o envía el enlace para que se afilien.</p></div><button class="button button-secondary" @click="load"><AppIcon name="refresh" />Actualizar</button></div>
 <EmptyState v-if="loading" loading title="Generando QR de afiliación…" />
 <EmptyState v-else-if="error && !qr" tone="is-error" title="No se pudo cargar" :text="error"><button class="button button-secondary" @click="load">Reintentar</button></EmptyState>
 <div v-else class="affiliate">
  <section class="qr-poster">
   <img class="qr-poster-mascot" :src="mascota" alt="">
   <p>Escanea y únete al club de</p>
   <h2>{{business?.name}}</h2>
   <img class="qr-image" :src="qr" alt="QR de afiliación de la heladería">
   <strong>Visita, acumula y disfruta.</strong>
  </section>
  <section class="panel affiliate-actions">
   <h2>Comparte tu club</h2>
   <div class="copy-field"><span>{{link}}</span></div>
   <button class="button button-primary button-block" @click="copy"><AppIcon :name="copied?'check':'copy'" />{{copied?'¡Enlace copiado!':'Copiar enlace'}}</button>
   <div class="action-grid">
    <button class="button button-secondary" @click="download"><AppIcon name="download" />Descargar QR</button>
    <button class="button button-secondary" @click="share"><AppIcon name="chat" />WhatsApp</button>
    <button v-if="canNativeShare" class="button button-secondary" @click="nativeShare"><AppIcon name="share" />Más opciones</button>
    <button class="button button-secondary" @click="presenting=true"><AppIcon name="expand" />Mostrar en pantalla</button>
   </div>
   <div v-if="error" class="alert alert-error" role="alert">{{error}}</div>
   <p class="hint">Este QR es permanente y pertenece a tu heladería. No es el QR personal que cada cliente usa para registrar sus compras.</p>
  </section>
 </div>
 <div v-if="presenting" class="present" role="dialog" aria-modal="true" aria-label="QR en pantalla completa">
  <button class="icon-button present-close" aria-label="Cerrar" @click="presenting=false"><AppIcon name="close" /></button>
  <BrandLogo />
  <h2>Únete al club de {{business?.name}}</h2>
  <img class="qr-image" :src="qr" alt="QR de afiliación">
  <p>Apunta la cámara de tu celular al código.</p>
 </div>
</section></template>
