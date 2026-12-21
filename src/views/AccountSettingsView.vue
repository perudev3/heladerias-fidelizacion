<script setup>
import {onMounted,ref} from 'vue'
import {apiRequest} from '../api'
import EmptyState from '../components/EmptyState.vue'
import AppIcon from '../components/AppIcon.vue'
const loading=ref(true),saving=ref(false),error=ref(''),success=ref(''),form=ref({name:'',email:'',password:'',password_confirmation:''})
async function load(){loading.value=true;try{const me=await apiRequest('me');form.value.name=me.user?.name||'';form.value.email=me.user?.email||''}catch(e){error.value=e.message||'No se pudo cargar el perfil.'}finally{loading.value=false}}
async function submit(){saving.value=true;error.value='';success.value='';try{if(form.value.password&&form.value.password.length<8)throw new Error('La contraseña debe tener al menos 8 caracteres.');const body={name:form.value.name,email:form.value.email};if(form.value.password)body.password=form.value.password;const result=await apiRequest('auth/profile',{method:'PATCH',body:JSON.stringify(body)});sessionStorage.setItem('heladerias_club_user',JSON.stringify({...JSON.parse(sessionStorage.getItem('heladerias_club_user')||'{}'),...result}));form.value.password='';success.value='Perfil actualizado correctamente.'}catch(e){error.value=e.message||'No se pudo actualizar el perfil.'}finally{saving.value=false}}
onMounted(load)
</script>
<template><section class="page-content page-narrow">
 <div class="page-heading"><div><h1>Mi perfil</h1><p>Actualiza tus datos de acceso y cambia tu contraseña.</p></div></div>
 <section class="panel">
  <EmptyState v-if="loading" loading title="Cargando perfil…" />
  <form v-else class="form" @submit.prevent="submit">
   <label>Nombre completo<input v-model.trim="form.name" required maxlength="150"></label>
   <label>Correo electrónico<input v-model.trim="form.email" type="email" required></label>
   <label>Nueva contraseña (opcional)<input v-model="form.password" type="password" minlength="8" autocomplete="new-password" placeholder="Deja vacío para conservar la actual"></label>
   <button class="button button-primary" :disabled="saving">{{saving?'Guardando…':'Guardar cambios'}}</button>
  </form>
  <div v-if="error" class="alert alert-error" role="alert">{{error}}</div><div v-if="success" class="alert alert-success" role="status">{{success}}</div>
 </section>
</section></template>
