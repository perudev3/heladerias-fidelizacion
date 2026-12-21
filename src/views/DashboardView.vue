<script setup>
import {computed,onMounted,ref} from 'vue'
import {useRouter} from 'vue-router'
import {apiRequest,setAccessToken,getBusinessId,setBusinessId} from '../api'
import {money,dateTime,label} from '../format'
import AppIcon from '../components/AppIcon.vue'
import EmptyState from '../components/EmptyState.vue'
const router=useRouter(),loading=ref(true),error=ref(''),profile=ref(null),businesses=ref([]),stats=ref(null),recent=ref([]),platformStats=ref(null)
const redeemed=ref(null),rewardCount=ref(null)
const role=computed(()=>businesses.value.find(b=>String(b.id)===String(getBusinessId()))?.pivot?.role||profile.value?.role||'')
const quickActions=computed(()=>[
 {to:'/panel/compras',icon:'receipt',label:'Registrar compra',roles:['business_admin','manager','staff']},
 {to:'/panel/canjes',icon:'ticket',label:'Canjear premio',roles:['business_admin','manager','staff']},
 {to:'/panel/clientes',icon:'users',label:'Clientes',roles:['business_admin','manager','staff']},
 {to:'/panel/productos',icon:'cone',label:'Productos',roles:['business_admin','manager']},
 {to:'/panel/recompensas',icon:'gift',label:'Recompensas',roles:['business_admin','manager']},
].filter(x=>x.roles.includes(role.value)))
// Indicadores complementarios de endpoints existentes; si fallan, el resumen sigue funcionando.
async function loadRewardStats(){
 redeemed.value=null;rewardCount.value=null
 const [r,w]=await Promise.allSettled([apiRequest('business/redemptions'),apiRequest('business/rewards')])
 if(r.status==='fulfilled')redeemed.value=r.value.total??r.value.data?.length??null
 if(w.status==='fulfilled')rewardCount.value=w.value.filter(x=>x.is_active).length
}
async function loadAccount(){
 loading.value=true;error.value=''
 try{
  const me=await apiRequest('me');profile.value=me.user;businesses.value=me.businesses||[]
  if(me.user?.is_superadmin){platformStats.value=await apiRequest('admin/dashboard');stats.value=null;recent.value=[]}
  else if(businesses.value.length){
   let id=getBusinessId()
   if(!businesses.value.some(b=>String(b.id)===String(id)))id=businesses.value[0].id
   setBusinessId(id)
   const data=await apiRequest('business/dashboard');stats.value=data;recent.value=data.recent_purchases||[];await loadRewardStats()
  }else stats.value=null
 }catch(e){if(e.status===401){setAccessToken(null);router.replace('/login');return}error.value=e.message||'No se pudo cargar la cuenta.'}
 finally{loading.value=false}
}
async function changeBusiness(event){setBusinessId(event.target.value);await loadAccount()}
onMounted(loadAccount)
</script>
<template><section class="page-content">
 <div class="page-heading"><div><h1>Hola, {{profile?.name?.split(' ')[0]||'bienvenido'}}</h1><p>{{profile?.is_superadmin?'Así va la plataforma LOOPI CLUB.':'Así va tu club hoy.'}}</p></div>
  <label v-if="!profile?.is_superadmin && businesses.length>1" class="business-picker">Negocio activo<select :value="getBusinessId()" @change="changeBusiness"><option v-for="b in businesses" :key="b.id" :value="b.id">{{b.name}}</option></select></label>
  <span v-else-if="profile" class="tag tag-brand">{{profile.is_superadmin?'Superadministrador':label(role)}}</span></div>
 <EmptyState v-if="loading" loading title="Cargando información…" />
 <EmptyState v-else-if="error" tone="is-error" title="No pudimos cargar el panel" :text="error"><button class="button button-secondary" @click="loadAccount">Reintentar</button></EmptyState>
 <template v-else-if="profile?.is_superadmin">
  <dl class="metrics"><div><dt>Heladerías</dt><dd>{{platformStats?.businesses??0}}</dd><span>Negocios registrados</span></div><div><dt>Activas</dt><dd>{{platformStats?.active_businesses??0}}</dd><span>Con acceso habilitado</span></div><div><dt>Administradores</dt><dd>{{platformStats?.administrators??0}}</dd><span>Cuentas comerciales</span></div><div><dt>Clientes</dt><dd>{{platformStats?.customers??0}}</dd><span>En toda la plataforma</span></div></dl>
  <div class="quick-actions"><RouterLink to="/panel/negocios"><AppIcon name="store" />Gestionar heladerías</RouterLink><RouterLink to="/panel/administradores"><AppIcon name="shield" />Gestionar administradores</RouterLink></div>
  <p class="hint">Este panel de supervisión no mezcla operaciones comerciales ni datos privados de una heladería.</p>
 </template>
 <EmptyState v-else-if="!businesses.length" title="Tu usuario aún no tiene un negocio asociado" text="El superadministrador debe crear una heladería y asignarte acceso antes de operar los módulos." />
 <template v-else>
  <div class="today">
   <section class="today-sales"><p>Ventas de hoy</p><b>{{money(stats?.sales_today)}}</b><span>{{stats?.purchases_today??0}} compra(s) confirmada(s)</span></section>
   <RouterLink v-if="role==='business_admin'" to="/panel/afiliacion" class="today-qr"><AppIcon name="qr" :size="40" /><div><strong>Suma clientes a tu club</strong><span>Muestra o comparte tu QR de afiliación</span></div><AppIcon name="arrow" /></RouterLink>
   <RouterLink v-else to="/panel/compras" class="today-qr"><AppIcon name="camera" :size="40" /><div><strong>Atiende un cliente</strong><span>Escanea su QR y registra la compra</span></div><AppIcon name="arrow" /></RouterLink>
  </div>
  <nav class="quick-actions" aria-label="Accesos rápidos"><RouterLink v-for="a in quickActions" :key="a.to" :to="a.to"><AppIcon :name="a.icon" />{{a.label}}</RouterLink></nav>
  <dl class="metrics"><div><dt>Clientes afiliados</dt><dd>{{stats?.customers??0}}</dd><span>En tu club</span></div><div><dt>Programas activos</dt><dd>{{stats?.active_programs??0}}</dd><span>Reglas de acumulación</span></div><div><dt>Premios publicados</dt><dd>{{rewardCount??'—'}}</dd><span>Disponibles para canje</span></div><div><dt>Premios entregados</dt><dd>{{redeemed??'—'}}</dd><span>Canjes registrados</span></div></dl>
  <section class="panel"><div class="panel-heading"><h2>Actividad reciente</h2><small>Últimas compras registradas</small></div>
   <div v-if="recent.length" class="table-wrap"><table class="table"><thead><tr><th>Cliente</th><th>Sucursal</th><th>Importe</th><th>Sellos</th><th>Fecha</th></tr></thead><tbody><tr v-for="p in recent" :key="p.id"><td data-label="Cliente">{{p.customer?.name}}</td><td data-label="Sucursal">{{p.branch?.name}}</td><td data-label="Importe">{{money(p.amount)}}</td><td data-label="Sellos"><span class="tag tag-points">+{{p.stamps_awarded}}</span></td><td data-label="Fecha">{{dateTime(p.created_at)}}</td></tr></tbody></table></div>
   <EmptyState v-else title="Todavía no hay compras registradas" text="Registra la primera compra escaneando el QR de un cliente."><RouterLink to="/panel/compras" class="button button-primary">Registrar compra</RouterLink></EmptyState>
  </section>
 </template>
</section></template>
