<script setup>
import {onMounted,ref} from 'vue'
import {useRoute,useRouter} from 'vue-router'
import {apiRequest,setCustomerToken} from '../api'
import BrandLogo from '../components/BrandLogo.vue'
import AppIcon from '../components/AppIcon.vue'
const route=useRoute(),router=useRouter()
const phone=ref(''),name=ref(''),email=ref(''),code=ref('')
const step=ref(1),loading=ref(false),error=ref(''),message=ref(''),verificationCode=ref(''),copied=ref(false),business=ref(null),programs=ref([])
async function loadBusiness(){try{const r=await apiRequest('public/'+route.params.slug);business.value=r.business;programs.value=r.programs||[]}catch(e){error.value=e.message||'No encontramos esta heladería.'}}
async function requestCode(){
 loading.value=true;error.value='';message.value='';verificationCode.value='';code.value=''
 try{
  const result=await apiRequest('public/'+route.params.slug+'/otp/request',{method:'POST',body:JSON.stringify({phone:phone.value.trim()})})
  verificationCode.value=String(result.verification_code||'')
  if(verificationCode.value.length!==6)throw new Error('La API no devolvió un código válido.')
  message.value=result.message||'Código generado correctamente.';step.value=2
 }catch(e){error.value=e.message||'No se pudo generar el código.'}
 finally{loading.value=false}
}
async function copyCode(){try{await navigator.clipboard.writeText(verificationCode.value);copied.value=true;setTimeout(()=>copied.value=false,1800)}catch{error.value='Selecciona el código y cópialo manualmente.'}}
async function verify(){
 loading.value=true;error.value=''
 try{
  const result=await apiRequest('public/'+route.params.slug+'/otp/verify',{method:'POST',body:JSON.stringify({phone:phone.value.trim(),code:code.value,name:name.value.trim(),email:email.value||null})})
  if(!result.access_token||!result.qr_payload)throw new Error('La API no devolvió la sesión y el QR del cliente.')
  setCustomerToken(result.access_token)
  sessionStorage.setItem('heladerias_club_customer_qr',result.qr_payload)
  await router.replace('/club/'+route.params.slug+'/mi-cuenta')
 }catch(e){error.value=e.message||'No se pudo verificar el código.'}
 finally{loading.value=false}
}
function backToPhone(){step.value=1;error.value='';message.value='';verificationCode.value='';code.value=''}
onMounted(loadBusiness)
</script>
<template>
 <main class="join-page"><section class="join-card">
  <BrandLogo />
  <p v-if="business" class="join-business"><AppIcon name="cone" />{{business.name}}</p>
  <h1>{{step===2?'Confirma tu código':'¡Cada visita suma!'}}</h1>
  <p v-if="step===1" class="muted">Ingresa con tu teléfono para ver tus sellos y recompensas en {{business?.name||'esta heladería'}}.</p>
  <p v-else class="muted">Escribe el código de seis dígitos que aparece en esta pantalla.</p>
  <ol class="join-steps" aria-label="Progreso"><li class="active">Tu teléfono</li><li :class="{active:step===2}">Tu código</li></ol>
  <form v-if="step===1" class="form" @submit.prevent="requestCode">
   <label for="customer-phone">Número de teléfono<input id="customer-phone" v-model.trim="phone" type="tel" autocomplete="tel" placeholder="+51 9XX XXX XXX" maxlength="30" required></label>
   <button class="button button-accent button-block" :disabled="loading">{{loading?'Generando código…':'Continuar'}}</button>
  </form>
  <form v-else class="form" @submit.prevent="verify">
   <div class="otp-display"><span>Tu código de verificación</span><strong>{{verificationCode}}</strong><button type="button" class="button button-secondary button-small" @click="copyCode">{{copied?'Copiado ✓':'Copiar código'}}</button><small>Válido durante 5 minutos · No se envía SMS</small></div>
   <label for="customer-name">Nombre completo<input id="customer-name" v-model.trim="name" autocomplete="name" placeholder="Tu nombre" required></label>
   <label for="customer-email">Correo electrónico (opcional)<input id="customer-email" v-model.trim="email" type="email" autocomplete="email" placeholder="correo@ejemplo.com"></label>
   <label for="customer-code">Ingresa el código<input id="customer-code" v-model.trim="code" class="otp-input" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" placeholder="000000" autocomplete="one-time-code" required></label>
   <button class="button button-accent button-block" :disabled="loading||code.length!==6">{{loading?'Verificando…':'Ingresar a mi tarjeta'}}</button>
   <button type="button" class="button button-link" @click="backToPhone">Cambiar número</button>
  </form>
  <div v-if="message&&step===2" class="alert alert-success" role="status">{{message}}</div><div v-if="error" class="alert alert-error" role="alert">{{error}}</div>
  <ul v-if="step===1&&programs.length" class="join-programs"><li v-for="p in programs" :key="p.id"><AppIcon name="gift" /><div><strong>{{p.name}}</strong><small>Completa {{p.stamps_per_reward}} sellos{{p.description?' · '+p.description:''}}</small></div></li></ul>
  <p class="hint join-note">El código se muestra en esta misma pantalla y no confirma la titularidad del teléfono. Tu QR es personal y no debes compartirlo.</p>
 </section></main>
</template>
