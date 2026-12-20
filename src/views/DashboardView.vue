<script setup>
import {onMounted,ref} from 'vue'
import {useRouter} from 'vue-router'
import {apiRequest,setAccessToken,getBusinessId,setBusinessId} from '../api'
const router=useRouter(),loading=ref(true),error=ref(''),profile=ref(null),businesses=ref([]),stats=ref(null),recent=ref([]),platformStats=ref(null)
const money=v=>new Intl.NumberFormat('es-PE',{style:'currency',currency:'PEN'}).format(Number(v||0))
async function loadAccount(){
 loading.value=true;error.value=''
 try{
  const me=await apiRequest('me');profile.value=me.user;businesses.value=me.businesses||[]
  if(me.user?.is_superadmin){platformStats.value=await apiRequest('admin/dashboard');stats.value=null;recent.value=[]}
  else if(businesses.value.length){
   let id=getBusinessId()
   if(!businesses.value.some(b=>String(b.id)===String(id)))id=businesses.value[0].id
   setBusinessId(id)
   const data=await apiRequest('business/dashboard');stats.value=data;recent.value=data.recent_purchases||[]
  }else stats.value=null
 }catch(e){if(e.status===401){setAccessToken(null);router.replace('/login');return}error.value=e.message||'No se pudo cargar la cuenta.'}
 finally{loading.value=false}
}
async function changeBusiness(event){setBusinessId(event.target.value);await loadAccount()}
onMounted(loadAccount)
</script>
<template><section class="page-content">
 <div class="page-heading"><div><span class="eyebrow">PANEL DE ADMINISTRACIÓN</span><h1>Hola, {{profile?.name?.split(' ')[0]||'bienvenido'}}<span>.</span></h1><p>Actividad real de tu programa de fidelización.</p></div><span class="status-pill status-ok"><i></i> API conectada</span></div>
 <div v-if="loading" class="state-card"><span class="loader"></span><strong>Cargando información…</strong></div>
 <div v-else-if="error" class="state-card state-error"><strong>No pudimos cargar el panel</strong><p>{{error}}</p><button class="secondary-button" @click="loadAccount">Reintentar</button></div>
 <template v-else>
  <div class="welcome-card"><div class="welcome-icon">✳</div><div><span class="eyebrow">SESIÓN AUTENTICADA</span><h2>{{profile?.name}}</h2><p>{{profile?.email||profile?.phone}}</p></div><span class="role-tag">{{profile?.is_superadmin?'Superadministrador':profile?.role}}</span></div>
  <div v-if="profile?.is_superadmin" class="stats-grid"><article class="stat-card"><small>HELADERÍAS</small><strong>{{platformStats?.businesses??0}}</strong><span>Negocios registrados</span></article><article class="stat-card"><small>HELADERÍAS ACTIVAS</small><strong>{{platformStats?.active_businesses??0}}</strong><span>Con acceso habilitado</span></article><article class="stat-card"><small>ADMINISTRADORES</small><strong>{{platformStats?.administrators??0}}</strong><span>Cuentas comerciales</span></article><article class="stat-card"><small>CLIENTES</small><strong>{{platformStats?.customers??0}}</strong><span>Registros en la plataforma</span></article></div>
  <div v-if="profile?.is_superadmin" class="notice-card"><strong>Panel de supervisión de plataforma.</strong><p>Administra heladerías y cuentas de administradores desde el menú. Este panel no mezcla operaciones comerciales ni datos privados de una heladería.</p></div>
  <div v-if="!profile?.is_superadmin && businesses.length" class="affiliate-dashboard-card"><div><span class="eyebrow">CRECE TU COMUNIDAD</span><strong>Invita a tus clientes a tu programa</strong><p>Comparte el QR de tu heladería para que se registren en segundos.</p></div><RouterLink to="/panel/afiliacion" class="primary-button">Ver mi QR de afiliación →</RouterLink></div>
  <div v-if="!profile?.is_superadmin && businesses.length>1" class="business-picker"><label>Negocio activo</label><select :value="getBusinessId()" @change="changeBusiness"><option v-for="b in businesses" :key="b.id" :value="b.id">{{b.name}}</option></select></div>
  <div v-if="!profile?.is_superadmin && !businesses.length" class="notice-card"><strong>Tu usuario aún no tiene un negocio asociado.</strong><p>El superadministrador debe crear una heladería y asignarte acceso antes de operar los módulos.</p></div>
  <template v-if="!profile?.is_superadmin && businesses.length">
   <div class="stats-grid"><article class="stat-card"><small>CLIENTES</small><strong>{{stats?.customers??0}}</strong><span>Registrados en el negocio</span></article><article class="stat-card"><small>PROGRAMAS ACTIVOS</small><strong>{{stats?.active_programs??0}}</strong><span>Reglas de fidelización</span></article><article class="stat-card"><small>COMPRAS HOY</small><strong>{{stats?.purchases_today??0}}</strong><span>Compras confirmadas</span></article><article class="stat-card"><small>VENTAS HOY</small><strong>{{money(stats?.sales_today)}}</strong><span>Importe registrado</span></article></div>
   <div class="section-title"><h2>Compras recientes</h2><p>Movimientos registrados en el servidor.</p></div>
   <div v-if="recent.length" class="data-table-wrap"><table class="data-table"><thead><tr><th>Cliente</th><th>Sucursal</th><th>Importe</th><th>Sellos</th><th>Fecha</th></tr></thead><tbody><tr v-for="p in recent" :key="p.id"><td>{{p.customer?.name}}</td><td>{{p.branch?.name}}</td><td>{{money(p.amount)}}</td><td>{{p.stamps_awarded}}</td><td>{{new Date(p.created_at).toLocaleString('es-PE')}}</td></tr></tbody></table></div><div v-else class="empty-inline">Todavía no hay compras registradas.</div>
  </template>
 </template>
</section></template>
