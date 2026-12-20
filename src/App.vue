<script setup>
import { computed, onMounted, ref } from 'vue'
import { apiRequest, getApiBaseUrl } from './api'

const active = ref('Resumen')
const menu = ref(false)
const search = ref('')
const apiState = ref('checking')
const apiMessage = ref('Comprobando conexión con la API…')
const links = ['Resumen', 'Programas', 'Tarjetas', 'Clientes', 'Movimientos', 'Recompensas', 'Sucursales', 'Personal', 'Ajustes']
const stats = [
  ['Clientes registrados', '1,284', '+12.8%', '♙', 'purple'],
  ['Sellos entregados', '8,642', '+8.4%', '✳', 'orange'],
  ['Recompensas canjeadas', '326', '+6.2%', '◇', 'green'],
  ['Compras registradas', '2,109', '+15.3%', '↗', 'blue'],
]
const events = [
  ['MC', 'María Cárdenas', 'Compra registrada · S/ 24.00', 'Hace 4 min', '+2', 'peach'],
  ['JP', 'Jorge Paredes', 'Recompensa canjeada · Helado doble', 'Hace 18 min', 'Canje', 'purple'],
  ['LR', 'Lucía Ramírez', 'Nueva tarjeta activada', 'Hace 32 min', 'Nuevo', 'green'],
  ['AS', 'Andrés Salas', 'Compra registrada · S/ 16.50', 'Hace 46 min', '+1', 'blue'],
]
const filtered = computed(() => events.filter(e => (e[1] + e[2]).toLowerCase().includes(search.value.toLowerCase())))

onMounted(async () => {
  if (!getApiBaseUrl()) {
    apiState.value = 'offline'
    apiMessage.value = 'Configura VITE_API_BASE_URL para conectar el backend.'
    return
  }
  try {
    await apiRequest('health')
    apiState.value = 'online'
    apiMessage.value = 'API disponible. Los módulos de negocio siguen en modo demostración.'
  } catch (error) {
    apiState.value = 'offline'
    apiMessage.value = error.message || 'No se pudo contactar la API.'
  }
})
</script>

<template>
  <div class="shell">
    <aside :class="{ open: menu }">
      <div class="brand"><b>✳</b><div><strong>heladería<span>club</span></strong><small>FIDELIZACIÓN DIGITAL</small></div></div>
      <div class="business"><i>N</i><div><b>Nievecita</b><small>Cuenta de negocio</small></div></div>
      <label class="group">GESTIÓN</label>
      <nav><button v-for="(link, i) in links" :key="link" :class="{ active: active === link }" @click="active = link; menu = false"><span>{{ ['▦','✳','▤','♙','↗','◇','⌖','♧','⚙'][i] }}</span>{{ link }}</button></nav>
      <div class="help"><b>¿Necesitas ayuda?</b><p>Estamos aquí para ayudarte a crecer.</p><a href="mailto:soporte@heladeriaclub.pe">Contactar soporte ↗</a></div>
      <div class="user"><i>SR</i><div><b>Samuel Rivas</b><small>Administrador</small></div></div>
    </aside>
    <main>
      <header><button class="hamb" @click="menu = !menu">☰</button><div>Nievecita <span>/</span> <b>{{ active === 'Resumen' ? 'Resumen general' : active }}</b></div><div class="right">♧　<i>SR</i> Samuel Rivas</div></header>
      <div class="content">
        <div class="welcome"><div><small>FIDELIZACIÓN DIGITAL　·　PANEL DE NEGOCIO</small><h1>{{ active === 'Resumen' ? 'Resumen general' : active }}<b>.</b></h1><p>Así se mueve la fidelización de tu heladería. ✨</p></div><button class="create" @click="active = 'Programas'">＋ Crear programa</button></div>
        <div class="notice" :class="apiState"><b>i</b><div><strong>{{ apiState === 'online' ? 'API conectada' : apiState === 'checking' ? 'Conectando con el backend' : 'API pendiente de conexión' }}</strong><p>{{ apiMessage }}</p></div><label>{{ apiState === 'online' ? 'EN LÍNEA' : apiState === 'checking' ? 'VERIFICANDO' : 'MODO DEMO' }}</label></div>
        <section class="stats"><article v-for="stat in stats" :key="stat[0]"><div>{{ stat[0] }}<i :class="stat[4]">{{ stat[3] }}</i></div><strong>{{ stat[1] }}</strong><small>↗ {{ stat[2] }} <span>vs. periodo anterior</span></small></article></section>
        <section class="columns">
          <article class="panel"><b>Actividad de fidelización</b><small>Seguimiento de los últimos 7 días · datos de demostración</small><div class="chart"><svg viewBox="0 0 700 220" preserveAspectRatio="none"><path d="M0 165 C35 150 55 125 100 137 S165 110 200 120 S265 70 300 95 S365 82 400 91 S465 35 500 58 S565 45 600 55 S665 20 700 29" fill="none" stroke="#9074d0" stroke-width="4"/><path d="M0 190 C40 185 60 175 100 180 S165 155 200 170 S265 145 300 158 S365 145 400 155 S465 120 500 135 S565 120 600 130 S665 112 700 118" fill="none" stroke="#eda66e" stroke-width="3" stroke-dasharray="5 5"/></svg><div>Lun　 Mar　 Mié　 Jue　 Vie　 Sáb　 Dom</div></div></article>
          <article class="panel program"><b>Tus programas</b><small>Programas activos · datos de demostración</small><div class="feature"><i>✳</i><div><label>● ACTIVO</label><b>Tu momento dulce</b><small>Por cada S/ 10 de compra<br>acumula 1 sello</small></div></div><div class="programstats"><div><b>10</b><small>Sellos meta</small></div><div><b>248</b><small>Participantes</small></div><div><b>86%</b><small>Progreso medio</small></div></div><button class="outline" @click="active = 'Programas'">Ver programa　→</button></article>
        </section>
        <section class="panel activity"><div class="activityhead"><div><b>Actividad reciente</b><small>Últimos movimientos · datos de demostración</small></div><div><input v-model="search" placeholder="Buscar cliente..."/><button @click="active = 'Movimientos'">Ver todos →</button></div></div><div class="thead"><span>CLIENTE</span><span>ACTIVIDAD</span><span>HORA</span><span>RESULTADO</span></div><div v-for="event in filtered" :key="event[1]" class="event"><div class="person"><i :class="event[5]">{{ event[0] }}</i><b>{{ event[1] }}</b></div><span>{{ event[2] }}</span><small>{{ event[3] }}</small><label>{{ event[4] }}</label></div></section>
        <footer>© 2026 Heladería Club <span>Fidelización para negocios que endulzan momentos ♥</span></footer>
      </div>
    </main>
  </div>
</template>

<style>
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@500;600;700;800&display=swap');
*{box-sizing:border-box}body{margin:0;background:#f8f7f4;color:#302c3b;font-family:'DM Sans',sans-serif}aside{position:fixed;inset:0 auto 0 0;width:245px;background:#fff;border-right:1px solid #eeedf0;padding:25px 17px;display:flex;flex-direction:column;z-index:5}.brand,.business,.user{display:flex;align-items:center;gap:10px}.brand{padding:0 7px 28px}.brand>b{background:#f1eafa;color:#8d70c9;border-radius:12px;padding:10px;font-size:23px}.brand strong{font:800 18px Manrope;display:block}.brand strong span{color:#9476d2}.brand small,.business small,.user small{display:block;font-size:9px;color:#9995a4}.business{border:1px solid #eeecf1;border-radius:10px;padding:10px;margin-bottom:25px}.business i,.user i,.right i{font-style:normal;background:#f1eafa;color:#8065b9;border-radius:9px;padding:9px}.business b,.user b{font-size:12px}.group{font-size:9px;color:#aaa;padding:0 10px 9px}nav{flex:1}nav button{display:block;width:100%;text-align:left;border:0;background:none;padding:12px;border-radius:8px;color:#777;font-size:12px}nav button span{display:inline-block;width:28px}nav button.active{background:#f2edfa;color:#765bb7}.help{background:#faf8fc;padding:13px;border-radius:10px;margin-bottom:15px;font-size:11px}.help p{color:#999;font-size:10px}.help a{color:#8065b9;text-decoration:none}.user{border-top:1px solid #eee;padding-top:14px}.user div{flex:1}.user i,.right i{border-radius:50%;font-size:10px}main{margin-left:245px}header{height:65px;background:white;border-bottom:1px solid #eee;display:flex;align-items:center;justify-content:space-between;padding:0 35px;font-size:11px;color:#999}header b{color:#4b4756}header span{padding:0 8px}.right{display:flex;align-items:center;gap:8px}.content{max-width:1400px;margin:auto;padding:35px}.welcome,.activityhead{display:flex;justify-content:space-between;align-items:center}.welcome small{font-size:9px;letter-spacing:1px;color:#aaa}.welcome h1{font:800 29px Manrope;margin:8px 0 4px}.welcome h1 b{color:#9476d2}.welcome p{font-size:12px;color:#999;margin:0}.create{background:#8065b9;color:white;border:0;border-radius:8px;padding:12px;font-weight:700}.notice{display:flex;gap:12px;align-items:center;background:#fffaf3;border:1px solid #f0e5d7;border-radius:9px;padding:10px 13px;margin:20px 0 15px}.notice.online{background:#f0faf3;border-color:#d7ecdc}.notice>b{background:#f6e7d4;padding:5px 9px;border-radius:50%}.notice strong{font-size:11px}.notice p{font-size:10px;color:#9c8c7c;margin:3px 0}.notice label{margin-left:auto;font-size:8px;color:#ad855c}.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:13px;margin-bottom:16px}.stats article,.panel{background:white;border:1px solid #eeecf0;border-radius:11px;padding:16px}.stats article>div{display:flex;justify-content:space-between;font-size:10px;color:#999;align-items:center}.stats article i{font-style:normal;padding:8px;border-radius:8px}.purple{background:#f1ebfa;color:#896bc6}.orange{background:#fff1e6;color:#dc9866}.green{background:#eaf5ee;color:#6ca27e}.blue{background:#eaf0fb;color:#7190c4}.stats article>strong{display:block;font:800 25px Manrope;margin:10px 0 4px}.stats article>small{font-size:9px;color:#6aab80}.stats article>small span{color:#aaa}.columns{display:grid;grid-template-columns:1.6fr 1fr;gap:15px;margin-bottom:16px}.panel>b{font:700 13px Manrope}.panel>small{display:block;color:#aaa;font-size:10px;margin-top:5px}.chart{height:190px;margin-top:22px;position:relative}.chart svg{width:100%;height:160px}.chart div{font-size:9px;color:#aaa}.feature{display:flex;align-items:center;gap:13px;background:#faf7fd;padding:13px;border-radius:9px;margin:18px 0}.feature>i{font-style:normal;background:#eee5fa;color:#9678cf;padding:15px;border-radius:12px;font-size:26px}.feature label{font-size:8px;color:#68a27a;display:block}.feature b{display:block;font:800 13px Manrope;margin:5px 0}.feature small{font-size:9px;color:#999}.programstats{display:flex;justify-content:space-around;text-align:center;margin-bottom:15px}.programstats b{display:block;font:800 17px Manrope}.programstats small{font-size:8px;color:#aaa}.outline{width:100%;padding:9px;border:1px solid #e9e3f2;background:white;border-radius:7px;color:#8065b9}.activity{padding:17px}.activityhead b{font:700 13px Manrope}.activityhead small{display:block;color:#aaa;font-size:10px;margin-top:5px}.activityhead input{padding:8px;border:1px solid #eee;border-radius:7px;font-size:10px}.activityhead button{border:0;background:none;color:#8065b9;font-size:10px;margin-left:10px}.thead,.event{display:grid;grid-template-columns:1.1fr 1.6fr .8fr .6fr;gap:10px;align-items:center}.thead{border-block:1px solid #eee;padding:11px 3px;margin-top:15px;color:#aaa;font-size:8px}.event{padding:10px 3px;border-bottom:1px solid #f3f1f4;font-size:9px;color:#777}.person{display:flex;align-items:center;gap:8px}.person i{padding:9px;border-radius:50%;font-style:normal}.person b{font-size:10px;color:#333}.event label{background:#f0eafa;color:#8265b9;padding:5px;border-radius:5px;justify-self:start}footer{display:flex;justify-content:space-between;color:#aaa;font-size:9px;padding:18px 2px}.hamb{display:none}@media(max-width:1000px){aside{width:215px}main{margin-left:215px}.content{padding:25px}.stats{grid-template-columns:repeat(2,1fr)}.columns{grid-template-columns:1fr}}@media(max-width:700px){aside{transform:translateX(-100%);transition:.2s}aside.open{transform:translateX(0);box-shadow:10px 0 30px #2222}main{margin:0}header{padding:0 14px}.hamb{display:block;border:0;background:none}.right{font-size:0}.content{padding:20px 13px}.welcome h1{font-size:23px}.welcome p{font-size:10px}.create{font-size:9px;padding:10px}.stats{gap:8px}.stats article{padding:11px}.stats article>strong{font-size:21px}.activityhead{align-items:flex-start;gap:10px;flex-direction:column}.activityhead>div:last-child{width:100%}.activityhead input{width:60%}.thead,.event{grid-template-columns:1.1fr 1.4fr .6fr}.thead span:nth-child(3),.event>small{display:none}.event{gap:5px}.person b{font-size:9px}.event>label{justify-self:end}footer{font-size:8px}}
</style>