<script setup>
import {computed,onMounted,ref} from 'vue'
import {useRoute,useRouter} from 'vue-router'
import {apiRequest,setAccessToken,getBusinessId,setBusinessId} from './api'
const route=useRoute(),router=useRouter()
const menuOpen=ref(false),signingOut=ref(false),isSuperAdmin=ref(false),userRole=ref('')
const navigation=[
 {label:'Resumen',path:'/panel',icon:'▦'},
 {label:'Negocios',path:'/panel/negocios',icon:'⌂',superadmin:true},
 {label:'Administradores',path:'/panel/administradores',icon:'♙',superadmin:true},
 {label:'Programas',path:'/panel/programas',icon:'✳',business:true},
 {label:'Tarjetas',path:'/panel/tarjetas',icon:'▤',business:true},
 {label:'Clientes',path:'/panel/clientes',icon:'♧',business:true},
 {label:'Compras',path:'/panel/compras',icon:'↗',business:true},
 {label:'Recompensas',path:'/panel/recompensas',icon:'◇',business:true},
 {label:'Canjes',path:'/panel/canjes',icon:'✓',business:true},
 {label:'Sucursales',path:'/panel/sucursales',icon:'⌖',business:true},
 {label:'Personal',path:'/panel/personal',icon:'♟',business:true,admin:true},
 {label:'Afiliación QR',path:'/panel/afiliacion',icon:'▦',business:true,admin:true},
 {label:'Configuración',path:'/panel/configuracion',icon:'⚙',business:true,admin:true},
 {label:'Mi perfil',path:'/panel/cuenta',icon:'◎'},
]
const visibleNavigation=computed(()=>navigation.filter(item=>{
 if(isSuperAdmin.value)return Boolean(item.superadmin)||['/panel','/panel/cuenta'].includes(item.path)
 if(item.superadmin)return false
 if(item.business&&userRole.value==='staff')return ['Clientes','Compras','Canjes'].includes(item.label)
 if(item.admin&&userRole.value==='manager')return item.label!=='Personal'
 return true
}))
const activeLabel=computed(()=>navigation.find(item=>item.path===route.path)?.label||'Panel')
onMounted(async()=>{
 try{
  const me=await apiRequest('me')
  isSuperAdmin.value=Boolean(me.user?.is_superadmin)
  userRole.value=me.user?.role||me.businesses?.[0]?.pivot?.role||'staff'
  sessionStorage.setItem('heladerias_club_user',JSON.stringify({...me.user,role:userRole.value,is_superadmin:isSuperAdmin.value}))
  if(!isSuperAdmin.value&&me.businesses?.length&&!me.businesses.some(b=>String(b.id)===String(getBusinessId())))setBusinessId(me.businesses[0].id)
 }catch{}
})
async function logout(){
 if(signingOut.value)return
 signingOut.value=true
 try{await apiRequest('auth/logout',{method:'POST'})}catch{}
 finally{setAccessToken(null);sessionStorage.removeItem('heladerias_club_user');setBusinessId(null);signingOut.value=false;menuOpen.value=false;router.replace({name:'login'})}
}
</script>
<template>
 <router-view v-if="['login','customer-club','customer-account'].includes(route.name)" />
 <div v-else class="app-shell">
  <div v-if="menuOpen" class="mobile-scrim" @click="menuOpen=false"></div>
  <aside class="sidebar" :class="{'sidebar-open':menuOpen}">
   <RouterLink to="/panel" class="brand" @click="menuOpen=false"><span class="brand-mark">✳</span><span><strong>heladería<span>club</span></strong><small>FIDELIZACIÓN DIGITAL</small></span></RouterLink>
   <div class="sidebar-caption">{{isSuperAdmin?'ADMINISTRACIÓN DE PLATAFORMA':'GESTIÓN DE HELADERÍA'}}</div>
   <nav class="main-nav"><RouterLink v-for="item in visibleNavigation" :key="item.path" :to="item.path" class="nav-link" active-class="nav-active" :exact-active-class="item.path==='/panel'?'nav-active':''" @click="menuOpen=false"><span class="nav-icon">{{item.icon}}</span>{{item.label}}</RouterLink></nav>
   <div class="sidebar-bottom"><div class="support-card"><strong>Centro de ayuda</strong><p>¿Necesitas ayuda con tu cuenta?</p><a href="mailto:soporte@heladeriaclub.pe">Contactar soporte ↗</a></div><button class="logout-button" :disabled="signingOut" @click="logout"><span>↪</span>{{signingOut?'Cerrando sesión…':'Cerrar sesión'}}</button></div>
  </aside>
  <main class="main-area">
   <header class="topbar">
    <button class="menu-toggle" aria-label="Abrir menú" :aria-expanded="menuOpen" @click="menuOpen=!menuOpen">☰</button>
    <div class="breadcrumb">Heladería Club <span>/</span> <strong>{{activeLabel}}</strong></div>
    <div class="topbar-actions"><div class="secure-label"><span></span> Sesión protegida</div><button class="topbar-logout" :disabled="signingOut" @click="logout">{{signingOut?'Saliendo…':'Cerrar sesión ↗'}}</button></div>
   </header>
   <router-view />
  </main>
 </div>
</template>
