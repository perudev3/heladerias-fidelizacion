<script setup>
import {ref} from 'vue'
import {useRoute} from 'vue-router'
import QRCode from 'qrcode'
import {apiRequest} from '../api'
const route=useRoute()
const phone=ref(''),name=ref(''),email=ref(''),code=ref('')
const step=ref(1),loading=ref(false),error=ref(''),message=ref(''),qr=ref(''),customer=ref(null)
async function requestCode(){
 loading.value=true;error.value='';message.value=''
 try{const r=await apiRequest('public/'+route.params.slug+'/otp/request',{method:'POST',body:JSON.stringify({phone:phone.value})});message.value=r.message;step.value=2}
 catch(e){error.value=e.message}finally{loading.value=false}
}
async function verify(){
 loading.value=true;error.value=''
 try{const r=await apiRequest('public/'+route.params.slug+'/otp/verify',{method:'POST',body:JSON.stringify({phone:phone.value,code:code.value,name:name.value,email:email.value||null})});customer.value=r.customer;qr.value=await QRCode.toDataURL(r.qr_payload,{width:300,margin:2});step.value=3}
 catch(e){error.value=e.message}finally{loading.value=false}
}
function download(){const a=document.createElement('a');a.href=qr.value;a.download='mi-qr-heladeria-club.png';a.click()}
</script>
<template><main class="customer-page"><section class="customer-card">
 <div class="mobile-login-brand"><span class="brand-mark">✳</span><strong>heladería<span>club</span></strong></div>
 <span class="eyebrow">TU PROGRAMA DE FIDELIZACIÓN</span>
 <h1>{{step===3?'¡Tu QR está listo!':'Acumula sellos en cada visita.'}}</h1>
 <p v-if="step===1">Ingresa tu teléfono para recibir un código de verificación por SMS.</p>
 <p v-else-if="step===2">Escribe el código de seis dígitos que enviamos a tu teléfono.</p>
 <p v-else>Presenta este código al personal de la heladería cuando realices una compra.</p>
 <form v-if="step===1" @submit.prevent="requestCode"><label>Teléfono en formato internacional</label><input v-model="phone" placeholder="+519XXXXXXXX" required><button class="login-submit" :disabled="loading">{{loading?'Enviando…':'Enviar código SMS'}}</button></form>
 <form v-else-if="step===2" @submit.prevent="verify"><label>Tu nombre</label><input v-model="name" placeholder="Nombre completo" required><label>Correo (opcional)</label><input v-model="email" type="email" placeholder="correo@ejemplo.com"><label>Código SMS</label><input v-model="code" inputmode="numeric" maxlength="6" placeholder="000000" required><button class="login-submit" :disabled="loading">{{loading?'Verificando…':'Verificar y generar mi QR'}}</button></form>
 <div v-else class="customer-qr"><img :src="qr" alt="Tu código QR personal"><strong>{{customer?.name}}</strong><span>{{customer?.phone}}</span><button class="login-submit" @click="download">Guardar mi QR</button></div>
 <div v-if="message" class="success-alert">{{message}}</div><div v-if="error" class="form-error">{{error}}</div>
 <p class="login-footnote">Tu QR es personal. No compartas su imagen con otras personas.</p>
</section></main></template>
