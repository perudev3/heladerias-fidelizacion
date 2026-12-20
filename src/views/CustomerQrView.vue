<script setup>
import {ref} from 'vue'
import {useRoute} from 'vue-router'
import QRCode from 'qrcode'
import {apiRequest} from '../api'

const route=useRoute()
const phone=ref(''),name=ref(''),email=ref(''),code=ref('')
const step=ref(1),loading=ref(false),error=ref(''),message=ref(''),qr=ref(''),customer=ref(null)
const verificationCode=ref(''),expiresIn=ref(300),copied=ref(false)

async function requestCode(){
 loading.value=true;error.value='';message.value='';verificationCode.value='';code.value=''
 try{
  const result=await apiRequest('public/'+route.params.slug+'/otp/request',{method:'POST',body:JSON.stringify({phone:phone.value.trim()})})
  verificationCode.value=String(result.verification_code||'')
  expiresIn.value=Number(result.expires_in||300)
  if(verificationCode.value.length!==6)throw new Error('La API no devolvió un código válido. Inténtalo nuevamente.')
  message.value=result.message||'Código generado correctamente.'
  step.value=2
 }catch(e){error.value=e.message||'No se pudo generar el código.'}
 finally{loading.value=false}
}
async function copyCode(){
 try{await navigator.clipboard.writeText(verificationCode.value);copied.value=true;setTimeout(()=>copied.value=false,1800)}
 catch{error.value='No se pudo copiar automáticamente. Selecciona el código y cópialo.'}
}
async function verify(){
 loading.value=true;error.value=''
 try{
  const result=await apiRequest('public/'+route.params.slug+'/otp/verify',{method:'POST',body:JSON.stringify({phone:phone.value.trim(),code:code.value,name:name.value,email:email.value||null})})
  customer.value=result.customer
  qr.value=await QRCode.toDataURL(result.qr_payload,{width:300,margin:2})
  verificationCode.value=''
  step.value=3
 }catch(e){error.value=e.message||'No se pudo verificar el código.'}
 finally{loading.value=false}
}
function download(){const a=document.createElement('a');a.href=qr.value;a.download='mi-qr-heladeria-club.png';a.click()}
function backToPhone(){step.value=1;error.value='';message.value='';verificationCode.value='';code.value=''}
</script>

<template>
 <main class="customer-page">
  <section class="customer-card">
   <div class="mobile-login-brand"><span class="brand-mark">✳</span><strong>heladería<span>club</span></strong></div>
   <div class="customer-progress" aria-label="Progreso del registro">
    <span :class="{active:step>=1}">1</span><i :class="{active:step>=2}"></i><span :class="{active:step>=2}">2</span><i :class="{active:step>=3}"></i><span :class="{active:step>=3}">3</span>
   </div>
   <span class="eyebrow">TU PROGRAMA DE FIDELIZACIÓN</span>
   <h1>{{step===3?'¡Tu QR está listo!':step===2?'Confirma tu código.':'Acumula sellos en cada visita.'}}</h1>
   <p v-if="step===1">Registra tu número para crear tu tarjeta digital de cliente.</p>
   <p v-else-if="step===2">Te mostramos un código de seis dígitos. Escríbelo para continuar con tu registro.</p>
   <p v-else>Presenta este código personal al equipo de la heladería cada vez que realices una compra.</p>

   <form v-if="step===1" @submit.prevent="requestCode">
    <label for="customer-phone">Número de teléfono</label>
    <input id="customer-phone" v-model.trim="phone" type="tel" autocomplete="tel" placeholder="+51 9XX XXX XXX" maxlength="30" required>
    <button class="login-submit" :disabled="loading">{{loading?'Generando código…':'Generar mi código'}}</button>
   </form>

   <form v-else-if="step===2" @submit.prevent="verify">
    <div class="otp-display">
     <span class="otp-display-label">TU CÓDIGO DE VERIFICACIÓN</span>
     <strong>{{verificationCode}}</strong>
     <button type="button" class="otp-copy" @click="copyCode">{{copied?'Copiado ✓':'Copiar código'}}</button>
     <small>Válido durante 5 minutos · No se envía ningún SMS</small>
    </div>
    <label for="customer-name">Nombre completo</label>
    <input id="customer-name" v-model.trim="name" autocomplete="name" placeholder="Tu nombre" required>
    <label for="customer-email">Correo electrónico (opcional)</label>
    <input id="customer-email" v-model.trim="email" type="email" autocomplete="email" placeholder="correo@ejemplo.com">
    <label for="customer-code">Ingresa el código mostrado arriba</label>
    <input id="customer-code" v-model.trim="code" class="otp-input" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" placeholder="000000" autocomplete="one-time-code" required>
    <button class="login-submit" :disabled="loading||code.length!==6">{{loading?'Verificando…':'Verificar y crear mi QR'}}</button>
    <button type="button" class="customer-back" @click="backToPhone">Cambiar número de teléfono</button>
   </form>

   <div v-else class="customer-qr">
    <img :src="qr" alt="Tu código QR personal">
    <strong>{{customer?.name}}</strong>
    <span>{{customer?.phone}}</span>
    <button class="login-submit" @click="download">Guardar mi QR</button>
   </div>
   <div v-if="message&&step===2" class="success-alert">{{message}}</div>
   <div v-if="error" class="form-error" role="alert">{{error}}</div>
   <p class="customer-security-note">El código se muestra en esta misma pantalla y no confirma la titularidad del teléfono. Tu QR es personal: no compartas su imagen.</p>
  </section>
 </main>
</template>
