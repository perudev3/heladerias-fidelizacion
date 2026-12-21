<script setup>
import {computed,onMounted,ref} from 'vue'
import {apiRequest} from '../api'
import EmptyState from '../components/EmptyState.vue'
import AppIcon from '../components/AppIcon.vue'
import {initial,label} from '../format'
const rows=ref([]),loading=ref(false),saving=ref(false),error=ref(''),success=ref(''),editing=ref(null)
const role=JSON.parse(sessionStorage.getItem('heladerias_club_user')||'{}').role
const canCreate=computed(()=>role==='business_admin')
const form=ref({name:'',email:'',phone:'',password:'',role:'staff',status:'active'})
function reset(){editing.value=null;form.value={name:'',email:'',phone:'',password:'',role:'staff',status:'active'}}
async function load(){loading.value=true;error.value='';try{rows.value=await apiRequest('business/staff')}catch(e){error.value=e.message||'No se pudo consultar el personal.'}finally{loading.value=false}}
function edit(user){editing.value=user.id;form.value={name:user.name,email:user.email||'',phone:user.phone||'',password:'',role:user.role,status:user.status}}
async function submit(){saving.value=true;error.value='';success.value='';try{const body={...form.value};if(!body.password)delete body.password;if(editing.value){await apiRequest('business/staff/'+editing.value,{method:'PUT',body:JSON.stringify(body)});success.value='Datos del colaborador actualizados.'}else{await apiRequest('business/staff',{method:'POST',body:JSON.stringify(body)});success.value='Cuenta de personal creada.'}reset();await load()}catch(e){error.value=e.message||'No se pudo guardar.'}finally{saving.value=false}}
onMounted(load)
</script>
<template><section class="page-content">
 <div class="page-heading"><div><h1>Personal</h1><p>Administra las cuentas y permisos del equipo de tu heladería.</p></div><button class="button button-secondary" @click="load"><AppIcon name="refresh" />Actualizar</button></div>
 <div v-if="error" class="alert alert-error" role="alert">{{error}}</div><div v-if="success" class="alert alert-success" role="status">{{success}}</div>
 <div class="split" :class="{'split-single':!(canCreate||editing)}">
  <section v-if="canCreate||editing" class="panel"><h2>{{editing?'Editar colaborador':'Crear acceso'}}</h2><form class="form" @submit.prevent="submit">
   <label>Nombre completo<input v-model.trim="form.name" required></label><label>Correo electrónico<input v-model.trim="form.email" type="email"></label><label>Teléfono<input v-model.trim="form.phone" type="tel"></label><label>{{editing?'Nueva contraseña (opcional)':'Contraseña inicial'}}<input v-model="form.password" type="password" :required="!editing" minlength="8" autocomplete="new-password"></label><label>Rol<select v-model="form.role"><option value="staff">Empleado</option><option value="manager">Encargado</option><option value="business_admin">Administrador</option></select></label><label>Estado<select v-model="form.status"><option value="active">Activo</option><option value="inactive">Inactivo</option></select></label>
   <button class="button button-primary" :disabled="saving">{{saving?'Guardando…':editing?'Guardar cambios':'Crear cuenta'}}</button><button v-if="editing" type="button" class="button button-secondary" @click="reset">Cancelar</button>
  </form></section>
  <section class="panel"><div class="panel-heading"><h2>Equipo registrado</h2><small>{{rows.length}} cuenta(s)</small></div>
   <EmptyState v-if="loading" loading title="Cargando…" />
   <ul v-else-if="rows.length" class="list"><li v-for="u in rows" :key="u.id"><span class="avatar">{{initial(u.name)}}</span><div class="list-body"><strong>{{u.name}}</strong><small>{{u.email||u.phone||'Sin contacto'}} · {{label(u.role)}}</small></div><span class="tag" :class="u.status==='active'?'tag-ok':'tag-off'">{{u.status==='active'?'Acceso activo':'Inactivo'}}</span><button class="button button-secondary button-small" @click="edit(u)">Editar</button></li></ul>
   <EmptyState v-else title="Todavía no hay colaboradores" text="Crea la primera cuenta para tu equipo." />
  </section>
 </div>
</section></template>
