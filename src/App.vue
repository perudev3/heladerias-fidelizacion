<script setup>
import {computed,ref,watch} from 'vue'
import {useRoute,useRouter} from 'vue-router'
import {apiRequest,getAccessToken,setAccessToken,getBusinessId,setBusinessId} from './api'
import AppIcon from './components/AppIcon.vue'
import BrandLogo from './components/BrandLogo.vue'
const route=useRoute(),router=useRouter()
const menuOpen=ref(false),signingOut=ref(false),isSuperAdmin=ref(false),userRole=ref(''),identityLoaded=ref(false)
const navigation=[
 {label:'Resumen',path:'/panel',icon:'home'},
 {label:'Negocios',path:'/panel/negocios',icon:'store',superadmin:true},
 {label:'Administradores',path:'/panel/administradores',icon:'shield',superadmin:true},
 {label:'Programas',path:'/panel/programas',icon:'sparkle',business:true},
 {label:'Productos',path:'/panel/productos',icon:'cone',business:true},
 {label:'Tarjetas',path:'/panel/tarjetas',icon:'card',business:true},
 {label:'Clientes',path:'/panel/clientes',icon:'users',business:true},
 {label:'Compras',path:'/panel/compras',icon:'receipt',business:true},
 {label:'Recompensas',path:'/panel/recompensas',icon:'gift',business:true},
 {label:'Canjes',path:'/panel/canjes',icon:'ticket',business:true},
 {label:'Sucursales',path:'/panel/sucursales',icon:'pin',business:true},
 {label:'Personal',path:'/panel/personal',icon:'team',business:true,admin:true},
 {label:'Afiliación QR',path:'/panel/afiliacion',icon:'qr',business:true,admin:true},
 {label:'Configuración',path:'/panel/configuracion',icon:'settings',business:true,admin:true},
 {label:'Mi perfil',path:'/panel/cuenta',icon:'user'},
]
const visibleNavigation=computed(()=>{
 if(isSuperAdmin.value)return navigation.filter(item=>item.superadmin||['/panel','/panel/cuenta'].includes(item.path))
 const role=userRole.value
 if(role==='staff')return navigation.filter(item=>['/panel','/panel/clientes','/panel/compras','/panel/canjes','/panel/cuenta'].includes(item.path))
 if(role==='manager')return navigation.filter(item=>!item.superadmin&&item.business&&!['/panel/personal','/panel/afiliacion','/panel/configuracion'].includes(item.path)||['/panel','/panel/cuenta'].includes(item.path))
 if(role==='business_admin')return navigation.filter(item=>!item.superadmin)
 return navigation.filter(item=>['/panel','/panel/cuenta'].includes(item.path))
})
const quickNavigation=computed(()=>{
 const wanted=isSuperAdmin.value?['/panel','/panel/negocios','/panel/administradores']:['/panel','/panel/compras','/panel/clientes','/panel/afiliacion','/panel/canjes']
 return wanted.map(path=>visibleNavigation.value.find(item=>item.path===path)).filter(Boolean).slice(0,4)
})
const activeLabel=computed(()=>navigation.find(item=>item.path===route.path)?.label||'Panel')
async function loadIdentity(){
 identityLoaded.value=false
 isSuperAdmin.value=false
 userRole.value=''
 try{
  const me=await apiRequest('me')
  const rawSuperAdmin=me.user?.is_superadmin
  isSuperAdmin.value=rawSuperAdmin===true||rawSuperAdmin===1||rawSuperAdmin==='1'
  const businesses=Array.isArray(me.businesses)?me.businesses:[]
  const selectedBusiness=businesses.find(b=>String(b.id)===String(getBusinessId()))||businesses[0]
  if(!isSuperAdmin.value&&selectedBusiness){
   if(String(selectedBusiness.id)!==String(getBusinessId()))setBusinessId(selectedBusiness.id)
  }
  const membershipRole=selectedBusiness?.pivot?.role
  userRole.value=isSuperAdmin.value?'superadmin':(membershipRole||me.user?.role||'')
  sessionStorage.setItem('heladerias_club_user',JSON.stringify({...me.user,role:userRole.value,is_superadmin:isSuperAdmin.value}))
 }catch{
  let cached={}
  try{cached=JSON.parse(sessionStorage.getItem('heladerias_club_user')||'{}')}catch{}
  isSuperAdmin.value=cached.is_superadmin===true||cached.is_superadmin===1||cached.is_superadmin==='1'
  userRole.value=isSuperAdmin.value?'superadmin':(cached.role||'')
 }finally{identityLoaded.value=true}
}
// El rol se consulta una sola vez por sesión: al abrir la app y cada vez que cambia el token (login/logout).
let identityToken=null
watch(()=>route.fullPath,()=>{
 const token=getAccessToken()
 if(!token){identityToken=null;isSuperAdmin.value=false;userRole.value='';identityLoaded.value=false;return}
 if(token===identityToken)return
 identityToken=token
 loadIdentity()
},{immediate:true})
async function logout(){
 if(signingOut.value)return
 signingOut.value=true
 try{await apiRequest('auth/logout',{method:'POST'})}catch{}
 finally{setAccessToken(null);sessionStorage.removeItem('heladerias_club_user');setBusinessId(null);signingOut.value=false;menuOpen.value=false;router.replace({name:'login'})}
}
</script>
<template>
 <router-view v-if="['login','landing','customer-club','customer-account'].includes(route.name)" />
 <div v-else class="app-shell">
  <div v-if="menuOpen" class="scrim" @click="menuOpen=false"></div>
  <aside class="sidebar" :class="{'is-open':menuOpen}">
   <RouterLink to="/panel" class="sidebar-brand" aria-label="Ir al resumen" @click="menuOpen=false"><BrandLogo /></RouterLink>
   <p class="sidebar-caption">{{isSuperAdmin?'Plataforma':'Tu heladería'}}</p>
   <nav v-if="identityLoaded" class="main-nav"><RouterLink v-for="item in visibleNavigation" :key="item.path" :to="item.path" class="nav-link" :active-class="item.path==='/panel'?'':'is-active'" exact-active-class="is-active" @click="menuOpen=false"><AppIcon :name="item.icon" />{{item.label}}</RouterLink></nav>
   <div class="sidebar-bottom"><p>¿Necesitas ayuda?<a href="mailto:soporte@heladeriaclub.pe">Contactar soporte</a></p><button class="nav-link" :disabled="signingOut" @click="logout"><AppIcon name="logout" />{{signingOut?'Cerrando sesión…':'Cerrar sesión'}}</button></div>
  </aside>
  <main class="main-area">
   <header class="topbar">
    <button class="icon-button menu-toggle" aria-label="Abrir menú" :aria-expanded="menuOpen" @click="menuOpen=!menuOpen"><AppIcon name="menu" /></button>
    <strong class="topbar-title">{{activeLabel}}</strong>
    <RouterLink to="/panel/cuenta" class="icon-button" aria-label="Mi perfil"><AppIcon name="user" /></RouterLink>
   </header>
   <router-view />
  </main>
  <nav v-if="identityLoaded" class="bottom-nav" aria-label="Accesos rápidos">
   <RouterLink v-for="item in quickNavigation" :key="item.path" :to="item.path" :active-class="item.path==='/panel'?'':'is-active'" exact-active-class="is-active"><AppIcon :name="item.icon" /><span>{{item.path==='/panel/afiliacion'?'Mi QR':item.label}}</span></RouterLink>
   <button type="button" @click="menuOpen=true"><AppIcon name="menu" /><span>Más</span></button>
  </nav>
 </div>
</template>
