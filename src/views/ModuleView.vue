<script setup>
import {computed,nextTick,onBeforeUnmount,onMounted,reactive,ref,watch} from 'vue'
import {useRoute} from 'vue-router'
import {apiRequest} from '../api'
import QRCode from 'qrcode'
import {money,dateTime,label,initial} from '../format'
import AppIcon from '../components/AppIcon.vue'
import EmptyState from '../components/EmptyState.vue'
import StampCard from '../components/StampCard.vue'
const route=useRoute(),loading=ref(false),saving=ref(false),error=ref(''),success=ref(''),rows=ref([]),branches=ref([]),programs=ref([]),customers=ref([]),products=ref([]),scanToken=ref(''),scanned=ref(null)
const form=reactive({})
const businessEditing=ref(null),businessHasAdmin=ref(false)
const isStaff=JSON.parse(sessionStorage.getItem('heladerias_club_user')||'{}').role==='staff'
let lastGeneratedSlug=''
function slugify(value){return String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')}
watch(()=>form.name,(name)=>{if(route.params.module!=='negocios')return;const next=slugify(name);if(!form.slug||form.slug===lastGeneratedSlug){form.slug=next;lastGeneratedSlug=next}})
const qrImage=ref(''),cycleRows=ref([]),selectedCustomer=ref(null),productEditing=ref(null),video=ref(null),cameraActive=ref(false)
let cameraStream=null,animationId=null
const configs={
 programas:{title:'Programas de fidelización',desc:'Define cómo se acumulan los sellos y cuándo se completa un ciclo.',endpoint:'business/programs',fields:[['name','Nombre','text'],['description','Descripción','text'],['earning_type','Tipo de acumulación','select',['amount','purchase','quantity','product']],['amount_per_stamp','Importe elegible por sello (S/)','number'],['stamps_per_reward','Sellos para completar ciclo','number']]},
 productos:{title:'Catálogo de productos',desc:'Registra los productos y precios de tu heladería para reutilizarlos en los programas de fidelización.',endpoint:'business/products/manage?all=1',fields:[['name','Nombre del producto','text'],['sku','Código interno (opcional)','text'],['price','Precio de venta (S/)','number'],['is_active','Estado','select',['true','false']] ]},
 clientes:{title:'Clientes',desc:'Registra clientes por negocio y genera su QR privado.',endpoint:'business/customers',fields:[['name','Nombre completo','text'],['phone','Teléfono','text'],['email','Correo','email'],['birth_date','Fecha de nacimiento','date']]},
 sucursales:{title:'Sucursales',desc:'Administra los locales que registran las compras.',endpoint:'business/branches',fields:[['name','Nombre','text'],['code','Código','text'],['address','Dirección','text'],['phone','Teléfono','text']]},
 recompensas:{title:'Recompensas',desc:'Configura los beneficios y el costo de canje en sellos.',endpoint:'business/rewards',fields:[['program_id','Programa','program'],['name','Nombre','text'],['description','Descripción','text'],['stamp_cost','Sellos necesarios','number'],['stock','Stock (vacío = ilimitado)','number']]},
 personal:{title:'Personal',desc:'Crea cuentas de acceso para administradores y colaboradores.',endpoint:'business/staff',fields:[['name','Nombre','text'],['email','Correo','email'],['phone','Teléfono','text'],['password','Contraseña temporal','password'],['role','Rol','select',['business_admin','manager','staff']]]},
 compras:{title:'Registrar compra',desc:'Escanea o ingresa el QR del cliente, verifica sus datos y confirma la compra.',endpoint:'business/purchases',fields:[]},
 tarjetas:{title:'Tarjetas y ciclos',desc:'Consulta los ciclos de fidelización y activa el siguiente ciclo cuando el cliente lo solicite.',endpoint:'business/customers',fields:[]},
 canjes:{title:'Canjes',desc:'Registra el canje de una recompensa y consulta el historial.',endpoint:'business/redemptions',fields:[['customer_id','ID del cliente','number'],['reward_id','ID de recompensa','number']]},
 negocios:{title:'Negocios',desc:'Crea y administra las heladerías de la plataforma.',endpoint:'admin/businesses',fields:[['name','Nombre comercial','text'],['slug','Identificador URL','text'],['legal_name','Razón social','text'],['tax_id','RUC','text'],['email','Correo','email'],['phone','Teléfono','text'],['branch_name','Sucursal principal','text'],['admin_name','Nombre del administrador','text'],['admin_email','Correo del administrador','email'],['admin_phone','Teléfono del administrador','text'],['admin_password','Contraseña inicial del administrador','password']]},
 configuracion:{title:'Configuración del negocio',desc:'Actualiza la información principal de tu heladería.',endpoint:'business/profile',fields:[['name','Nombre comercial','text'],['legal_name','Razón social','text'],['tax_id','RUC','text'],['email','Correo','email'],['phone','Teléfono','text']]},
}
const config=computed(()=>configs[route.params.module]||configs.clientes)
const title=computed(()=>config.value.title)
const dataRows=computed(()=>Array.isArray(rows.value)?rows.value:(rows.value?.data||[]))
function clearForm(){detail.value=null;qrImage.value='';lastGeneratedSlug='';businessEditing.value=null;businessHasAdmin.value=false;productEditing.value=null;Object.keys(form).forEach(k=>delete form[k]);config.value.fields.forEach(f=>form[f[0]]=f[2]==='number'?(f[0]==='amount_per_stamp'?10:f[0]==='stamps_per_reward'?10:''):f[2]==='select'?f[3][0]:'');if(route.params.module==='programas')form.product_ids=[];if(route.params.module==='productos')form.is_active='true'}
async function load(){
 loading.value=true;error.value=''
 try{
  if(route.params.module==='tarjetas'){const r=await apiRequest('business/customers?per_page=100');rows.value=r.data||[]}
  else if(route.params.module==='productos'){rows.value=await apiRequest('business/products/manage?all=1')}
  else if(route.params.module==='programas'){const [p,catalog]=await Promise.all([apiRequest('business/programs'),apiRequest('business/products')]);rows.value=p;products.value=catalog}
  else if(route.params.module==='configuracion'){const p=await apiRequest('business/profile');Object.assign(form,p)}
  else if(route.params.module==='compras'){const [r,b,p,catalog]=await Promise.all([apiRequest('business/purchases'),apiRequest('business/branches'),apiRequest('business/programs'),apiRequest('business/products')]);rows.value=r.data||[];branches.value=b.filter(x=>x.status==='active');programs.value=p.filter(x=>x.is_active);products.value=catalog}
  else if(route.params.module==='clientes'){const r=await apiRequest('business/customers?per_page=100');rows.value=r.data||[]}
  else if(route.params.module==='canjes'){const [r,c,w]=await Promise.all([apiRequest('business/redemptions'),apiRequest('business/customers?per_page=100'),apiRequest('business/rewards')]);rows.value=r.data||[];customers.value=c.data||[];programs.value=w}
  else {rows.value=await apiRequest(config.value.endpoint);if(route.params.module==='recompensas')programs.value=(await apiRequest('business/programs')).filter(x=>x.is_active)}
  if(route.params.module==='tarjetas'){programs.value=(await apiRequest('business/programs')).filter(x=>x.is_active)}
 }catch(e){error.value=e.message||'No se pudo consultar la información.'}
 finally{loading.value=false}
}
function editBusiness(b){
 businessEditing.value=b.id
 const admin=b.users?.[0]||null
 businessHasAdmin.value=Boolean(admin)
 Object.assign(form,{
  name:b.name||'',slug:b.slug||'',legal_name:b.legal_name||'',tax_id:b.tax_id||'',email:b.email||'',phone:b.phone||'',
  branch_name:b.branches?.find(x=>x.code==='PRINCIPAL')?.name||b.branches?.[0]?.name||'Sucursal principal',
  admin_name:admin?.name||'',admin_email:admin?.email||'',admin_phone:admin?.phone||'',admin_password:''
 })
 nextTick(()=>document.querySelector('#module-form')?.scrollIntoView({behavior:'smooth',block:'start'}))
}
async function submit(){
 saving.value=true;error.value='';success.value=''
 try{
  if(route.params.module==='compras'){
   if(!scanned.value)throw new Error('Primero valida el QR del cliente.')
   const payload={qr_token:scanToken.value.replace(/^HC1:/,''),branch_id:Number(form.branch_id),program_id:Number(form.program_id),amount:Number(form.amount),idempotency_key:crypto.randomUUID(),details:{items:form.product_id?[{product_id:Number(form.product_id),quantity:Number(form.quantity||1)}]:[]}}
   const result=await apiRequest('business/purchases',{method:'POST',body:JSON.stringify(payload)})
   success.value=`Compra confirmada. Sellos otorgados: ${result.stamps_awarded}. Saldo sobrante: S/ ${result.remainder_amount}.`;scanned.value=null;scanToken.value='';clearForm();await load();return
  }
  const body={...form}
  if(route.params.module==='negocios')body.slug=slugify(body.slug||body.name)
  if(body.amount_per_stamp!==undefined)body.amount_per_stamp=Number(body.amount_per_stamp)
  if(route.params.module==='programas')body.rules={product_ids:body.earning_type==='product'?(form.product_ids||[]).map(Number):[]}
  if(route.params.module==='productos'){body.price=Number(body.price);body.is_active=body.is_active==='true'||body.is_active===true;body.sku=String(body.sku||'').trim()||null}
  if(body.stamps_per_reward!==undefined)body.stamps_per_reward=Number(body.stamps_per_reward)
  if(body.program_id!==undefined)body.program_id=Number(body.program_id)
  if(body.stamp_cost!==undefined)body.stamp_cost=Number(body.stamp_cost)
  if(body.stock==='')body.stock=null
  const businessEdit=route.params.module==='negocios'&&businessEditing.value
  const productEdit=route.params.module==='productos'&&productEditing.value
  const result=await apiRequest(businessEdit?'admin/businesses/'+businessEditing.value:productEdit?'business/products/'+productEditing.value:config.value.endpoint,{method:route.params.module==='configuracion'||businessEdit||productEdit?'PATCH':'POST',body:JSON.stringify(body)})
  if(route.params.module==='clientes'){qrImage.value=await QRCode.toDataURL(result.qr_payload,{width:240,margin:2});success.value='Cliente creado. Descarga o imprime este QR para entregárselo.'}else if(route.params.module==='negocios'){success.value=businessEdit?'Heladería, sucursal y administrador actualizados correctamente.':'Heladería y administrador creados. Enlace de afiliación: '+window.location.origin+'/club/'+(result.business?.slug||result.slug||body.slug)}else if(route.params.module==='productos'){success.value=productEdit?'Producto actualizado correctamente.':'Producto agregado al catálogo.'}else success.value=route.params.module==='configuracion'?'Configuración actualizada.':'Registro guardado correctamente.'
  clearForm();await load()
 }catch(e){error.value=e.message||'No se pudo guardar.'}
 finally{saving.value=false}
}
async function scan(){
 error.value='';success.value='';scanned.value=null
 try{const token=scanToken.value.trim().replace(/^HC1:/,'');if(!token)throw new Error('Ingresa el contenido del QR.');const r=await apiRequest('business/qr/scan',{method:'POST',body:JSON.stringify({qr_token:token})});scanned.value=r.customer;scanToken.value=token}
 catch(e){error.value=e.message||'QR no válido.'}
}
async function startCamera(){
 error.value=''
 if(!('BarcodeDetector' in window)){error.value='Tu navegador no permite escaneo QR automático. Pega el código manualmente.';return}
 try{
  cameraStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}}})
  cameraActive.value=true
  await nextTick()
  video.value.srcObject=cameraStream
  await video.value.play()
  const detector=new window.BarcodeDetector({formats:['qr_code']})
  const detect=async()=>{
   if(!cameraActive.value)return
   try{
    const codes=await detector.detect(video.value)
    if(codes.length){scanToken.value=codes[0].rawValue;stopCamera();await scan();return}
   }catch{}
   animationId=requestAnimationFrame(detect)
  }
  detect()
 }catch(e){error.value='No se pudo acceder a la cámara. Revisa los permisos del navegador.';stopCamera()}
}
function stopCamera(){
 cameraActive.value=false
 if(animationId)cancelAnimationFrame(animationId)
 if(cameraStream){cameraStream.getTracks().forEach(track=>track.stop());cameraStream=null}
}
async function viewCycles(customer){error.value='';selectedCustomer.value=customer;cycleRows.value=[];try{cycleRows.value=await apiRequest('business/customers/'+customer.id+'/cycles')}catch(e){error.value=e.message}}
function closeCustomerCard(){selectedCustomer.value=null;cycleRows.value=[]}
function editProduct(product){productEditing.value=product.id;Object.assign(form,{name:product.name||'',sku:product.sku||'',price:Number(product.price||0),is_active:product.is_active?'true':'false'});nextTick(()=>document.querySelector('#module-form')?.scrollIntoView({behavior:'smooth',block:'start'}))}
async function activate(customer){
 const program=programs.value[0];if(!program){error.value='Primero crea un programa activo.';return}
 try{await apiRequest(`business/customers/${customer.id}/cycles/activate`,{method:'POST',body:JSON.stringify({program_id:program.id})});success.value=`Nuevo ciclo activado para ${customer.name}.`;await load()}catch(e){error.value=e.message}
}
const detail=ref(null),detailLoading=ref(false)
async function viewCustomer(customer){error.value='';detail.value=customer;detailLoading.value=true;try{detail.value=await apiRequest('business/customers/'+customer.id)}catch(e){error.value=e.message;detail.value=null}finally{detailLoading.value=false}}
function recordSummary(r){
 const module=route.params.module
 if(module==='programas')return [label(r.earning_type),r.stamps_per_reward+' sellos por ciclo',['amount','product'].includes(r.earning_type)?money(r.amount_per_stamp)+' por sello':'',(r.rewards_count??0)+' premio(s)',r.description].filter(Boolean).join(' · ')
 if(module==='recompensas')return [r.program?.name,r.stock===null?'Stock ilimitado':'Stock: '+r.stock,r.description].filter(Boolean).join(' · ')
 if(module==='sucursales')return [r.code,r.address,r.phone].filter(Boolean).join(' · ')
 if(module==='clientes')return [r.phone,r.email].filter(Boolean).join(' · ')
 return r.phone||r.description||label(r.role||r.status)
}
const moduleIcon=computed(()=>({programas:'sparkle',recompensas:'gift',sucursales:'pin',clientes:'user'})[route.params.module]||'card')
function scrollToForm(){document.querySelector('#module-form')?.scrollIntoView({behavior:'smooth'})}
function downloadQr(){if(!qrImage.value)return;const a=document.createElement('a');a.href=qrImage.value;a.download='qr-cliente-loopi-club.png';a.click()}
watch(()=>route.params.module,()=>{clearForm();load()})
onMounted(()=>{clearForm();load()})
onBeforeUnmount(stopCamera)
</script>
<template><section class="page-content">
 <div class="page-heading"><div><h1>{{title}}</h1><p>{{config.desc}}</p></div><button v-if="!['compras','tarjetas','canjes','negocios','configuracion'].includes(route.params.module) && !(route.params.module==='clientes'&&isStaff)" class="button button-primary" @click="scrollToForm"><AppIcon name="plus" />Nuevo registro</button></div>
 <div v-if="qrImage" class="qr-result"><img class="qr-image" :src="qrImage" alt="Código QR del cliente"><div><strong>QR del cliente listo</strong><p>Este código se muestra una sola vez por seguridad.</p><button class="button button-primary" @click="downloadQr"><AppIcon name="download" />Descargar QR</button></div></div>
 <div v-if="error" class="alert alert-error" role="alert">{{error}}</div><div v-if="success" class="alert alert-success" role="status">{{success}}</div>

 <div v-if="route.params.module==='compras'" class="split split-even">
  <section class="panel"><h2><span class="step">1</span>Identificar cliente</h2>
   <div class="form"><label>Código del QR<input v-model="scanToken" placeholder="Pega el QR o código HC1:…"></label>
   <div class="action-grid"><button class="button button-primary" @click="scan">Validar QR</button><button class="button button-secondary" type="button" @click="cameraActive ? stopCamera() : startCamera()"><AppIcon name="camera" />{{cameraActive ? 'Cerrar cámara' : 'Usar cámara'}}</button></div></div>
   <video v-show="cameraActive" ref="video" class="qr-camera" playsinline muted></video>
   <div v-if="scanned" class="validated"><span class="avatar">{{initial(scanned.name)}}</span><div class="list-body"><strong>{{scanned.name}}</strong><small>{{scanned.phone}}</small></div><span class="tag tag-ok"><AppIcon name="check" :size="14" />Cliente validado</span></div>
  </section>
  <section class="panel"><h2><span class="step">2</span>Detalle de compra</h2><form class="form" @submit.prevent="submit"><label>Sucursal<select v-model="form.branch_id" required><option value="">Seleccionar</option><option v-for="b in branches" :value="b.id" :key="b.id">{{b.name}}</option></select></label><label>Programa<select v-model="form.program_id" required><option value="">Seleccionar</option><option v-for="p in programs" :value="p.id" :key="p.id">{{p.name}}</option></select></label><label>Importe de compra (S/)<input v-model.number="form.amount" type="number" inputmode="decimal" min=".01" step=".01" required></label><label>Producto (si el programa lo requiere)<select v-model="form.product_id"><option value="">Seleccionar producto</option><option v-for="p in products" :key="p.id" :value="p.id">{{p.name}} · {{money(p.price)}}</option></select></label><label>Cantidad de unidades<input v-model.number="form.quantity" type="number" inputmode="numeric" min="1" step="1" placeholder="1"></label><button class="button button-accent button-block" :disabled="saving||!scanned">{{saving?'Procesando…':'Confirmar compra y sumar sellos'}}</button><p v-if="!scanned" class="hint">Valida primero el QR del cliente.</p></form></section>
 </div>

 <section v-else-if="route.params.module==='tarjetas'" class="panel"><EmptyState v-if="loading && !selectedCustomer" loading title="Cargando clientes…" /><div v-else-if="dataRows.length" class="table-wrap"><table class="table"><thead><tr><th>Cliente</th><th>Teléfono</th><th>Estado</th><th>Acciones</th></tr></thead><tbody><tr v-for="c in dataRows" :key="c.id"><td data-label="Cliente">{{c.name}}</td><td data-label="Teléfono">{{c.phone}}</td><td data-label="Estado"><span class="tag" :class="c.status==='inactive'?'tag-off':'tag-ok'">{{label(c.status)}}</span></td><td class="table-actions"><button class="button button-secondary button-small" @click="viewCycles(c)">Ver tarjeta</button><button class="button button-primary button-small" @click="activate(c)">Activar ciclo</button></td></tr></tbody></table></div><EmptyState v-else title="No hay clientes registrados" text="Comparte tu QR de afiliación o regístralos desde Clientes." /></section>

 <div v-else-if="route.params.module==='productos'" class="split">
  <section class="panel"><h2>{{productEditing?'Editar producto':'Agregar producto'}}</h2><form id="module-form" class="form" @submit.prevent="submit"><label v-for="f in config.fields" :key="f[0]">{{f[1]}}<select v-if="f[2]==='select'" v-model="form[f[0]]"><option value="true">Activo</option><option value="false">Inactivo</option></select><input v-else v-model="form[f[0]]" :type="f[2]" :required="f[0]==='name'||f[0]==='price'" :min="f[0]==='price'?'0':undefined" :step="f[0]==='price'?'0.01':undefined"></label><button class="button button-primary" :disabled="saving">{{saving?'Guardando…':productEditing?'Guardar cambios':'Guardar producto'}}</button><button v-if="productEditing" class="button button-secondary" type="button" @click="clearForm">Cancelar edición</button></form></section>
  <section class="panel"><div class="panel-heading"><h2>Tu carta</h2><small>{{dataRows.length}} producto(s)</small><button class="icon-button" aria-label="Actualizar" @click="load"><AppIcon name="refresh" /></button></div><EmptyState v-if="loading" loading title="Cargando…" /><ul v-else-if="dataRows.length" class="product-grid"><li v-for="p in dataRows" :key="p.id" :class="{'is-off':!p.is_active}"><span class="product-art"><AppIcon name="cone" :size="40" /></span><strong>{{p.name}}</strong><small>{{p.sku||'Sin código'}}</small><b>{{money(p.price)}}</b><span class="tag" :class="p.is_active?'tag-ok':'tag-off'">{{p.is_active?'Activo':'Inactivo'}}</span><button class="button button-secondary button-small" type="button" @click="editProduct(p)">Editar</button></li></ul><EmptyState v-else title="Tu carta está vacía" text="Agrega tu primer producto para usarlo en compras y programas." /></section>
 </div>

 <div v-else-if="route.params.module==='canjes'" class="split">
  <section class="panel"><h2>Registrar canje</h2><form class="form" @submit.prevent="submit"><label>Cliente<select v-model.number="form.customer_id" required><option value="">Seleccionar cliente</option><option v-for="c in customers" :key="c.id" :value="c.id">{{c.name}} · {{c.phone}} (ID {{c.id}})</option></select></label><label>Recompensa<select v-model.number="form.reward_id" required><option value="">Seleccionar recompensa</option><option v-for="w in programs" :key="w.id" :value="w.id">{{w.name}} · {{w.stamp_cost}} sellos</option></select></label><button class="button button-accent" :disabled="saving">{{saving?'Procesando…':'Confirmar canje'}}</button></form><p class="hint">El servidor verifica el saldo, el stock y que el premio no se haya canjeado en este ciclo.</p></section>
  <section class="panel"><h2>Historial de canjes</h2><EmptyState v-if="loading" loading title="Cargando…" /><div v-else-if="dataRows.length" class="table-wrap"><table class="table"><thead><tr><th>Código</th><th>Cliente</th><th>Recompensa</th><th>Sellos</th><th>Fecha</th></tr></thead><tbody><tr v-for="x in dataRows" :key="x.id"><td data-label="Código"><code>{{x.code}}</code></td><td data-label="Cliente">{{x.customer?.name}}</td><td data-label="Recompensa">{{x.reward?.name}}</td><td data-label="Sellos">{{x.stamps_spent}}</td><td data-label="Fecha">{{dateTime(x.redeemed_at)}}</td></tr></tbody></table></div><EmptyState v-else title="Todavía no hay canjes" text="Cuando un cliente complete sus sellos, registra aquí su premio." /></section>
 </div>

 <div v-else-if="route.params.module==='negocios'" class="split">
  <section class="panel"><h2>{{businessEditing ? "Editar heladería y administrador" : "Registrar heladería"}}</h2><form id="module-form" class="form" @submit.prevent="submit"><label v-for="f in config.fields" :key="f[0]">{{f[1]}}<input v-model="form[f[0]]" :type="f[2]" :placeholder="f[0]==='slug'?'mi-heladeria':''" :required="f[0]==='admin_password' ? (!businessEditing || !businessHasAdmin) : !['admin_phone','legal_name','tax_id','phone'].includes(f[0])" :pattern="f[0]==='slug'?'[a-z0-9]+(?:-[a-z0-9]+)*':undefined" :title="f[0]==='slug'?'Solo minúsculas, números y guiones. Se genera automáticamente desde el nombre.':''"></label><p class="hint">El identificador se genera a partir del nombre comercial. Puedes editarlo con minúsculas, números y guiones.</p><button class="button button-primary" :disabled="saving">{{saving?'Guardando…':businessEditing?'Guardar cambios':'Crear negocio'}}</button></form></section>
  <section class="panel"><div class="panel-heading"><h2>Heladerías registradas</h2><small>{{dataRows.length}} en esta página</small><button class="icon-button" aria-label="Actualizar lista" @click="load"><AppIcon name="refresh" /></button></div><EmptyState v-if="loading" loading title="Cargando heladerías…" /><ul v-else-if="dataRows.length" class="list"><li v-for="b in dataRows" :key="b.id"><span class="avatar">{{initial(b.name)}}</span><div class="list-body"><strong>{{b.name}}</strong><small>{{b.email||'Sin correo'}} · {{b.slug}} · {{b.branches_count??b.branches?.length??0}} sucursal(es)</small><small v-if="b.phone">{{b.phone}}</small></div><span class="tag" :class="b.status==='active'?'tag-ok':'tag-off'">{{label(b.status)}}</span><button class="button button-secondary button-small" type="button" @click="editBusiness(b)">Editar</button></li></ul><EmptyState v-else title="Todavía no has registrado heladerías" text="Crea la primera con el formulario." /></section>
 </div>

 <div v-else class="split" :class="{'split-single':route.params.module==='clientes'&&isStaff}">
  <section v-if="route.params.module==='programas'" class="panel"><h2>Crear programa</h2><form id="module-form" class="form" @submit.prevent="submit"><label v-for="f in config.fields" :key="f[0]">{{f[1]}}<select v-if="f[2]==='select'" v-model="form[f[0]]"><option v-for="o in f[3]" :key="o" :value="o">{{label(o)}}</option></select><input v-else v-model="form[f[0]]" :type="f[2]" :required="!['description'].includes(f[0])" :min="f[0]==='amount_per_stamp'?'0.01':f[0]==='stamps_per_reward'?'1':undefined"></label><fieldset v-if="form.earning_type==='product'" class="picker"><legend>Productos que participan</legend><p class="hint">Solo las compras de estos productos acumulan saldo para sellos.</p><label v-for="p in products" :key="p.id"><input v-model="form.product_ids" type="checkbox" :value="p.id"><span>{{p.name}}</span><small>{{money(p.price)}}</small></label><p v-if="!products.length" class="hint">Primero registra productos en el catálogo.</p></fieldset><button class="button button-primary" :disabled="saving||(form.earning_type==='product'&&!form.product_ids.length)">{{saving?'Guardando…':'Guardar programa'}}</button></form></section>
  <section v-else-if="!(route.params.module==='clientes' && isStaff)" class="panel"><h2>{{route.params.module==='configuracion'?'Datos del establecimiento':'Registrar'}}</h2><form id="module-form" class="form" @submit.prevent="submit"><label v-for="f in config.fields" :key="f[0]">{{f[1]}}<select v-if="f[2]==='select'" v-model="form[f[0]]"><option v-for="o in f[3]" :key="o" :value="o">{{label(o)}}</option></select><select v-else-if="f[2]==='program'" v-model="form[f[0]]"><option value="">Seleccionar</option><option v-for="p in programs" :key="p.id" :value="p.id">{{p.name}}</option></select><input v-else v-model="form[f[0]]" :type="f[2]" :required="!['description','email','birth_date','stock','phone'].includes(f[0])"></label><button class="button button-primary" :disabled="saving">{{saving?'Guardando…':'Guardar'}}</button></form></section>
  <section v-if="route.params.module==='configuracion'" class="panel"><h2>Ajustes relacionados</h2><nav class="link-list"><RouterLink to="/panel/programas"><AppIcon name="sparkle" />Programas de fidelización<AppIcon name="arrow" /></RouterLink><RouterLink to="/panel/sucursales"><AppIcon name="pin" />Sucursales<AppIcon name="arrow" /></RouterLink><RouterLink to="/panel/afiliacion"><AppIcon name="qr" />QR y enlace de afiliación<AppIcon name="arrow" /></RouterLink><RouterLink to="/panel/cuenta"><AppIcon name="user" />Datos de acceso<AppIcon name="arrow" /></RouterLink></nav></section>
  <section v-else class="panel"><div class="panel-heading"><h2>Registros</h2><small>{{dataRows.length}}</small><button class="icon-button" aria-label="Actualizar" @click="load"><AppIcon name="refresh" /></button></div><EmptyState v-if="loading" loading title="Cargando…" /><ul v-else-if="dataRows.length" class="list"><li v-for="r in dataRows" :key="r.id"><span class="avatar" :class="{'avatar-pink':route.params.module==='recompensas'}"><template v-if="route.params.module==='clientes'">{{initial(r.name)}}</template><AppIcon v-else :name="moduleIcon" /></span><div class="list-body"><strong>{{r.name||r.customer?.name||r.code||'Registro #'+r.id}}</strong><small>{{recordSummary(r)}}</small></div><span v-if="r.stamp_cost!==undefined" class="tag tag-points">{{r.stamp_cost}} sellos</span><span v-if="r.is_active!==undefined" class="tag" :class="r.is_active?'tag-ok':'tag-off'">{{r.is_active?'Activo':'Inactivo'}}</span><button v-if="route.params.module==='clientes'" class="button button-secondary button-small" type="button" @click="viewCustomer(r)">Ver detalle</button></li></ul><EmptyState v-else title="Aún no hay registros" text="Lo que guardes aparecerá aquí." /></section>
 </div>

 <div v-if="selectedCustomer" class="modal-backdrop" @click.self="closeCustomerCard"><section class="modal" role="dialog" aria-modal="true" :aria-label="'Tarjeta de '+selectedCustomer.name"><header><div><h2>{{selectedCustomer.name}}</h2><small>{{selectedCustomer.phone}}</small></div><button class="icon-button" type="button" aria-label="Cerrar tarjeta" @click="closeCustomerCard"><AppIcon name="close" /></button></header><div v-if="cycleRows.length" class="stamp-list"><StampCard v-for="cycle in cycleRows" :key="cycle.id" :cycle="cycle" /></div><EmptyState v-else title="Sin ciclos todavía" text="Activa un ciclo para que empiece a acumular sellos." /></section></div>

 <div v-if="detail" class="modal-backdrop" @click.self="detail=null"><section class="modal" role="dialog" aria-modal="true" :aria-label="'Detalle de '+detail.name"><header><div><h2>{{detail.name}}</h2><small>{{[detail.phone,detail.email,label(detail.status||'active')].filter(Boolean).join(' · ')}}</small></div><button class="icon-button" type="button" aria-label="Cerrar detalle" @click="detail=null"><AppIcon name="close" /></button></header>
  <EmptyState v-if="detailLoading" loading title="Cargando detalle…" />
  <template v-else><div v-if="detail.cycles?.length" class="stamp-list"><StampCard v-for="cycle in detail.cycles" :key="cycle.id" :cycle="cycle" /></div><p v-else class="empty-line">Todavía no tiene ciclos.</p>
   <h3>Historial de actividad</h3><ul v-if="detail.movements?.length" class="list"><li v-for="m in detail.movements" :key="m.id"><div class="list-body"><strong>{{label(m.type)}}</strong><small>{{m.description}} · {{dateTime(m.created_at)}}</small></div><b class="delta" :class="{minus:m.stamps_delta<0}">{{m.stamps_delta>0?'+':''}}{{m.stamps_delta||0}}</b></li></ul><p v-else class="empty-line">Sin movimientos.</p></template>
 </section></div>
</section></template>
