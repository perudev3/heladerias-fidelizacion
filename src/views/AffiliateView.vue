<script setup>
import {computed,onMounted,ref} from 'vue'
import QRCode from 'qrcode'
import {apiRequest} from '../api'
const loading=ref(true),error=ref(''),business=ref(null),qr=ref('')
const link=computed(()=>business.value?window.location.origin+'/club/'+business.value.slug:'')
async function load(){loading.value=true;error.value='';try{business.value=await apiRequest('business/profile');qr.value=await QRCode.toDataURL(link.value,{width:360,margin:2,errorCorrectionLevel:'H'})}catch(e){error.value=e.message||'No se pudo generar el QR de afiliación.'}finally{loading.value=false}}
async function copy(){try{await navigator.clipboard.writeText(link.value);alert('Enlace copiado.')}catch{error.value='No se pudo copiar automáticamente. Copia el enlace manualmente.'}}
function download(){const a=document.createElement('a');a.href=qr.value;a.download='qr-afiliacion-'+business.value.slug+'.png';a.click()}
function share(){window.open('https://wa.me/?text='+encodeURIComponent('¡Únete al programa de fidelización de '+business.value.name+'! Regístrate aquí: '+link.value),'_blank','noopener')}
onMounted(load)
</script>
<template><section class="page-content">
 <div class="page-heading"><div><span class="eyebrow">CRECIMIENTO DE TU COMUNIDAD</span><h1>Invita a tus clientes<span>.</span></h1><p>Comparte este enlace o coloca el QR en tu mostrador para que se afilien.</p></div><button class="secondary-button" @click="load">Actualizar</button></div>
 <div v-if="loading" class="state-card"><span class="loader"></span><strong>Generando QR de afiliación…</strong></div>
 <div v-else-if="error" class="state-card state-error"><strong>No se pudo cargar</strong><p>{{error}}</p></div>
 <div v-else class="affiliate-layout">
  <section class="module-panel affiliate-qr-panel"><span class="eyebrow">QR OFICIAL DE TU HELADERÍA</span><h2>{{business?.name}}</h2><img :src="qr" alt="QR de afiliación de la heladería"><p>El cliente escanea este QR y llega al registro o acceso de tu programa.</p><button class="primary-button" @click="download">Descargar QR para imprimir</button></section>
  <section class="module-panel affiliate-link-panel"><span class="eyebrow">ENLACE DE AFILIACIÓN</span><h2>Tu enlace público</h2><div class="affiliate-url">{{link}}</div><button class="primary-button" @click="copy">Copiar enlace</button><button class="secondary-button" @click="share">Compartir por WhatsApp</button><div class="affiliate-tip"><strong>Importante</strong><p>Este QR es permanente y pertenece a tu heladería. No es el QR personal que cada cliente utiliza para registrar sus compras.</p></div></section>
 </div>
</section></template>