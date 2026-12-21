<script setup>
import {onMounted,ref} from 'vue'
import {apiRequest} from '../api'
import EmptyState from '../components/EmptyState.vue'
import AppIcon from '../components/AppIcon.vue'
import {initial} from '../format'
const rows=ref([]),businesses=ref([]),loading=ref(false),saving=ref(false),error=ref(''),success=ref(''),editing=ref(null)
const form=ref({business_id:'',name:'',email:'',phone:'',password:'',status:'active'})
function reset(){editing.value=null;form.value={business_id:businesses.value[0]?.id||'',name:'',email:'',phone:'',password:'',status:'active'}}
async function load(){loading.value=true;error.value='';try{const [a,b]=await Promise.all([apiRequest('admin/administrators'),apiRequest('admin/businesses')]);rows.value=Array.isArray(a)?a:(a.data||[]);businesses.value=b.data||[];if(!form.value.business_id)form.value.business_id=businesses.value[0]?.id||''}catch(e){error.value=e.message||'No se pudieron consultar administradores.'}finally{loading.value=false}}
function edit(row){editing.value=row.id;form.value={business_id:row.businesses?.[0]?.id||'',name:row.name,email:row.email,phone:row.phone||'',password:'',status:row.status}}
async function submit(){saving.value=true;error.value='';success.value='';try{const body={...form.value,business_id:Number(form.value.business_id)};if(!body.password)delete body.password;if(editing.value){delete body.business_id;await apiRequest('admin/administrators/'+editing.value,{method:'PATCH',body:JSON.stringify(body)});success.value='Administrador actualizado.'}else{await apiRequest('admin/administrators',{method:'POST',body:JSON.stringify(body)});success.value='Administrador creado y vinculado a la heladería.'}reset();await load()}catch(e){error.value=e.message||'No se pudo guardar.'}finally{saving.value=false}}
onMounted(load)
</script>
<template><section class="page-content">
 <div class="page-heading"><div><h1>Administradores</h1><p>Crea, edita, activa o desactiva cuentas de las heladerías.</p></div><button class="button button-secondary" @click="load"><AppIcon name="refresh" />Actualizar</button></div>
 <div v-if="error" class="alert alert-error" role="alert">{{error}}</div><div v-if="success" class="alert alert-success" role="status">{{success}}</div>
 <div class="split">
  <section class="panel"><h2>{{editing?'Editar administrador':'Nuevo administrador'}}</h2><form class="form" @submit.prevent="submit">
   <label>Heladería<select v-model="form.business_id" required :disabled="Boolean(editing)"><option value="">Seleccionar</option><option v-for="b in businesses" :key="b.id" :value="b.id">{{b.name}}</option></select></label>
   <label>Nombre completo<input v-model.trim="form.name" required maxlength="150"></label>
   <label>Correo electrónico<input v-model.trim="form.email" type="email" required></label>
   <label>Teléfono<input v-model.trim="form.phone" type="tel"></label>
   <label>{{editing?'Nueva contraseña (opcional)':'Contraseña inicial'}}<input v-model="form.password" type="password" :required="!editing" minlength="8" autocomplete="new-password"></label>
   <label>Estado<select v-model="form.status"><option value="active">Activo</option><option value="inactive">Inactivo</option></select></label>
   <button class="button button-primary" :disabled="saving">{{saving?'Guardando…':editing?'Guardar cambios':'Crear administrador'}}</button><button v-if="editing" type="button" class="button button-secondary" @click="reset">Cancelar edición</button>
  </form></section>
  <section class="panel"><div class="panel-heading"><h2>Cuentas vinculadas</h2><small>{{rows.length}} administrador(es)</small></div>
   <EmptyState v-if="loading" loading title="Cargando…" />
   <ul v-else-if="rows.length" class="list"><li v-for="a in rows" :key="a.id"><span class="avatar">{{initial(a.name)}}</span><div class="list-body"><strong>{{a.name}}</strong><small>{{a.email}} · {{a.businesses?.map(b=>b.name).join(', ')||'Sin negocio'}}</small></div><span class="tag" :class="a.status==='active'?'tag-ok':'tag-off'">{{a.status==='active'?'Acceso activo':'Desactivado'}}</span><button class="button button-secondary button-small" @click="edit(a)">Editar</button></li></ul>
   <EmptyState v-else title="Todavía no hay administradores" text="Completa el formulario para dar acceso a una heladería." />
  </section>
 </div>
</section></template>
