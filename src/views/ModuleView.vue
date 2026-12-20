<script setup>
import {computed,nextTick,onBeforeUnmount,onMounted,reactive,ref,watch} from 'vue'
import {useRoute} from 'vue-router'
import {apiRequest} from '../api'
import QRCode from 'qrcode'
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
function clearForm(){qrImage.value='';lastGeneratedSlug='';businessEditing.value=null;businessHasAdmin.value=false;productEditing.value=null;Object.keys(form).forEach(k=>delete form[k]);config.value.fields.forEach(f=>form[f[0]]=f[2]==='number'?(f[0]==='amount_per_stamp'?10:f[0]==='stamps_per_reward'?10:''):f[2]==='select'?f[3][0]:'');if(route.params.module==='programas')form.product_ids=[];if(route.params.module==='productos')form.is_active='true'}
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
function fieldValue(row,key){return row?.[key]??'—'}
function scrollToForm(){document.querySelector('#module-form')?.scrollIntoView({behavior:'smooth'})}
function downloadQr(){if(!qrImage.value)return;const a=document.createElement('a');a.href=qrImage.value;a.download='qr-cliente-heladeria.png';a.click()}
watch(()=>route.params.module,()=>{clearForm();load()})
onMounted(()=>{clearForm();load()})
onBeforeUnmount(stopCamera)
</script>
<template><section class="page-content">
 <div class="page-heading"><div><span class="eyebrow">GESTIÓN DE HELADERÍA CLUB</span><h1>{{title}}<span>.</span></h1><p>{{config.desc}}</p></div><button v-if="!['compras','tarjetas','canjes','negocios'].includes(route.params.module)" class="primary-button" @click="scrollToForm">Nuevo registro</button></div>
 <div v-if="qrImage" class="qr-result"><img :src="qrImage" alt="Código QR del cliente"><p>Este código se genera una sola vez por seguridad.</p><button class="secondary-button" @click="downloadQr">Descargar QR</button></div>
 <div v-if="error" class="form-error module-alert">{{error}}</div><div v-if="success" class="success-alert">{{success}}</div>
 <div v-if="route.params.module==='compras'" class="module-panel">
  <h2>1. Identificar cliente</h2><div class="inline-form"><input v-model="scanToken" placeholder="Pega el QR o código HC1:…"><button class="primary-button" @click="scan">Validar QR</button><button class="secondary-button" type="button" @click="cameraActive ? stopCamera() : startCamera()">{{cameraActive ? 'Cerrar cámara' : 'Escanear con cámara'}}</button></div><video v-show="cameraActive" ref="video" class="qr-camera" playsinline muted></video>
  <div v-if="scanned" class="scanned-customer"><strong>{{scanned.name}}</strong><span>{{scanned.phone}}</span><span class="status-pill status-ok">Cliente validado</span></div>
  <h2>2. Detalle de compra</h2><form class="module-form" @submit.prevent="submit"><label>Sucursal<select v-model="form.branch_id" required><option value="">Seleccionar</option><option v-for="b in branches" :value="b.id" :key="b.id">{{b.name}}</option></select></label><label>Programa<select v-model="form.program_id" required><option value="">Seleccionar</option><option v-for="p in programs" :value="p.id" :key="p.id">{{p.name}}</option></select></label><label>Importe de compra (S/)<input v-model.number="form.amount" type="number" min=".01" step=".01" required></label><label>Producto (si el programa lo requiere)<select v-model="form.product_id"><option value="">Seleccionar producto</option><option v-for="p in products" :key="p.id" :value="p.id">{{p.name}} · S/ {{Number(p.price).toFixed(2)}}</option></select></label><label>Cantidad de unidades<input v-model.number="form.quantity" type="number" min="1" step="1" value="1"></label><button class="primary-button" :disabled="saving||!scanned">{{saving?'Procesando…':'Confirmar compra y calcular sellos'}}</button></form>
 </div>
 <div v-else-if="route.params.module==='tarjetas'" class="module-panel"><div v-if="loading">Cargando clientes…</div><div v-else-if="dataRows.length" class="data-table-wrap"><table class="data-table"><thead><tr><th>Cliente</th><th>Teléfono</th><th>Estado</th><th>Acciones</th></tr></thead><tbody><tr v-for="c in dataRows" :key="c.id"><td>{{c.name}}</td><td>{{c.phone}}</td><td>{{c.status}}</td><td><button class="secondary-button" @click="viewCycles(c)">Ver tarjeta</button> <button class="secondary-button" @click="activate(c)">Activar ciclo</button></td></tr></tbody></table></div><div v-else class="empty-inline">No hay clientes registrados.</div>
  <div v-if="selectedCustomer" class="customer-modal-backdrop" @click.self="closeCustomerCard"><section class="customer-modal" role="dialog" aria-modal="true" :aria-label="'Tarjeta de '+selectedCustomer.name"><header><div><span class="eyebrow">TARJETA DE FIDELIZACIÓN</span><h2>{{selectedCustomer.name}}</h2><small>{{selectedCustomer.phone}}</small></div><button class="modal-close" type="button" aria-label="Cerrar tarjeta" @click="closeCustomerCard">×</button></header><div v-if="cycleRows.length" class="customer-modal-cycles"><article v-for="cycle in cycleRows" :key="cycle.id"><div class="panel-heading"><div><strong>{{cycle.program?.name||'Programa de sellos'}}</strong><small>Ciclo {{cycle.cycle_number}} · {{cycle.status==='active'?'En curso':cycle.status==='completed'?'Completado':cycle.status}}</small></div><b>{{cycle.stamps}} sellos</b></div><div class="customer-stamp-grid"><span v-for="n in Math.max(1,cycle.program?.stamps_per_reward||10)" :key="n" :class="{'stamp-filled':n<=cycle.stamps}">{{n<=cycle.stamps?'✓':'●'}}</span></div><div class="customer-cycle-meta"><span>Saldo sobrante</span><strong>S/ {{Number(cycle.remainder_amount||0).toFixed(2)}}</strong></div></article></div><div v-else-if="loading">Cargando tarjeta…</div><div v-else class="empty-inline">Este cliente todavía no tiene ciclos.</div></section></div>
  </div>
 <div v-else-if="route.params.module==='productos'" class="module-layout">
  <div class="module-panel"><h2>{{productEditing?'Editar producto':'Agregar producto'}}</h2><form id="module-form" class="module-form" @submit.prevent="submit"><label v-for="f in config.fields" :key="f[0]">{{f[1]}}<select v-if="f[2]==='select'" v-model="form[f[0]]"><option value="true">Activo</option><option value="false">Inactivo</option></select><input v-else v-model="form[f[0]]" :type="f[2]" :required="f[0]==='name'||f[0]==='price'" :min="f[0]==='price'?'0':undefined" :step="f[0]==='price'?'0.01':undefined"></label><button class="primary-button" :disabled="saving">{{saving?'Guardando…':productEditing?'Guardar cambios':'Guardar producto'}}</button><button v-if="productEditing" class="secondary-button" type="button" @click="clearForm">Cancelar edición</button></form></div>
  <div class="module-panel"><div class="panel-heading"><div><h2>Productos registrados</h2><small>{{dataRows.length}} producto(s)</small></div><button class="secondary-button" @click="load">Actualizar</button></div><div v-if="loading">Cargando…</div><div v-else-if="dataRows.length" class="record-list"><article v-for="p in dataRows" :key="p.id"><div><strong>{{p.name}}</strong><small>{{p.sku||'Sin código'}} · S/ {{Number(p.price).toFixed(2)}} · {{p.is_active?'Activo':'Inactivo'}}</small></div><button class="secondary-button" type="button" @click="editProduct(p)">Editar</button></article></div><div v-else class="empty-inline">Todavía no has agregado productos.</div></div>
 </div>
 <div v-else-if="route.params.module==='canjes'" class="module-layout">
  <div class="module-panel"><h2>Registrar canje</h2><form class="module-form" @submit.prevent="submit"><label>Cliente<select v-model.number="form.customer_id" required><option value="">Seleccionar cliente</option><option v-for="c in customers" :key="c.id" :value="c.id">{{c.name}} · {{c.phone}} (ID {{c.id}})</option></select></label><label>Recompensa<select v-model.number="form.reward_id" required><option value="">Seleccionar recompensa</option><option v-for="w in programs" :key="w.id" :value="w.id">{{w.name}} · {{w.stamp_cost}} sellos</option></select></label><button class="primary-button" :disabled="saving">{{saving?'Procesando…':'Confirmar canje'}}</button></form><p class="form-hint">El servidor verificará el saldo, el stock y que la recompensa no haya sido canjeada en este ciclo.</p></div>
  <div class="module-panel"><h2>Historial de canjes</h2><div v-if="loading">Cargando…</div><div v-else-if="dataRows.length" class="data-table-wrap"><table class="data-table"><thead><tr><th>Código</th><th>Cliente</th><th>Recompensa</th><th>Sellos</th><th>Fecha</th></tr></thead><tbody><tr v-for="x in dataRows" :key="x.id"><td>{{x.code}}</td><td>{{x.customer?.name}}</td><td>{{x.reward?.name}}</td><td>{{x.stamps_spent}}</td><td>{{x.redeemed_at}}</td></tr></tbody></table></div><div v-else class="empty-inline">Todavía no hay canjes.</div></div>
 </div>
 <div v-else-if="route.params.module==='negocios'" class="module-layout">
  <div class="module-panel"><h2>{{businessEditing ? "Editar heladería y administrador" : "Registrar heladería"}}</h2><form id="module-form" class="module-form" @submit.prevent="submit"><label v-for="f in config.fields" :key="f[0]">{{f[1]}}<input v-model="form[f[0]]" :type="f[2]" :placeholder="f[0]==='slug'?'mi-heladeria':''" :required="f[0]==='admin_password' ? (!businessEditing || !businessHasAdmin) : !['admin_phone','legal_name','tax_id','phone'].includes(f[0])" :pattern="f[0]==='slug'?'[a-z0-9]+(?:-[a-z0-9]+)*':undefined" :title="f[0]==='slug'?'Solo minúsculas, números y guiones. Se genera automáticamente desde el nombre.':''"></label><small class="form-hint">El identificador se genera automáticamente a partir del nombre comercial. Puedes editarlo; utiliza minúsculas, números y guiones.</small><button class="primary-button" :disabled="saving">{{saving?'Guardando…':businessEditing?'Guardar cambios':'Crear negocio'}}</button></form></div>
  <div class="module-panel"><div class="panel-heading"><div><h2>Heladerías registradas</h2><small>{{dataRows.length}} empresas en esta página</small></div><button class="secondary-button" @click="load">Actualizar lista</button></div><div v-if="loading">Cargando heladerías…</div><div v-else-if="dataRows.length" class="record-list"><article v-for="b in dataRows" :key="b.id"><div><strong>{{b.name}}</strong><small>{{b.email||'Sin correo'}} · {{b.slug}} · {{b.branches_count??b.branches?.length??0}} sucursal(es)</small><small v-if="b.phone">{{b.phone}}</small></div><div class="business-row-actions"><span class="business-status">{{b.status==='active'?'Activo':'Inactivo'}}</span><button class="secondary-button" type="button" @click="editBusiness(b)">Editar</button></div></article></div><div v-else class="empty-inline">Todavía no has registrado heladerías.</div></div>
 </div>
 <div v-else class="module-layout">
  <div v-if="route.params.module==='programas'" class="module-panel"><h2>Crear programa</h2><form id="module-form" class="module-form" @submit.prevent="submit"><label v-for="f in config.fields" :key="f[0]">{{f[1]}}<select v-if="f[2]==='select'" v-model="form[f[0]]"><option v-for="o in f[3]" :key="o" :value="o">{{o==='amount'?'Por importe':o==='purchase'?'Por compra':o==='quantity'?'Por cantidad':'Por productos'}}</option></select><input v-else v-model="form[f[0]]" :type="f[2]" :required="!['description'].includes(f[0])" :min="f[0]==='amount_per_stamp'?'0.01':f[0]==='stamps_per_reward'?'1':undefined"></label><div v-if="form.earning_type==='product'" class="product-picker"><strong>Productos que participan</strong><p>Solo las compras de estos productos acumularán saldo elegible para sellos.</p><label v-for="p in products" :key="p.id" class="product-option"><input v-model="form.product_ids" type="checkbox" :value="p.id"><span>{{p.name}} <small>S/ {{Number(p.price).toFixed(2)}}</small></span></label><small v-if="!products.length" class="form-hint">Primero registra productos en el catálogo.</small></div><button class="primary-button" :disabled="saving||(form.earning_type==='product'&&!form.product_ids.length)">{{saving?'Guardando…':'Guardar programa'}}</button></form></div>
  <div v-else-if="!(route.params.module==='clientes' && isStaff)" class="module-panel"><h2>Registrar</h2><form id="module-form" class="module-form" @submit.prevent="submit"><label v-for="f in config.fields" :key="f[0]">{{f[1]}}<select v-if="f[2]==='select'" v-model="form[f[0]]"><option v-for="o in f[3]" :key="o" :value="o">{{o}}</option></select><select v-else-if="f[2]==='program'" v-model="form[f[0]]"><option value="">Seleccionar</option><option v-for="p in programs" :key="p.id" :value="p.id">{{p.name}}</option></select><input v-else v-model="form[f[0]]" :type="f[2]" :required="!['description','email','birth_date','stock','phone'].includes(f[0])"></label><button class="primary-button" :disabled="saving">{{saving?'Guardando…':'Guardar'}}</button></form></div>
  <div class="module-panel"><div class="panel-heading"><h2>Registros</h2><button class="secondary-button" @click="load">Actualizar</button></div><div v-if="loading">Cargando…</div><div v-else-if="dataRows.length" class="record-list"><article v-for="r in dataRows" :key="r.id"><div><strong>{{r.name||r.customer?.name||r.code||'Registro #'+r.id}}</strong><small>{{r.phone||r.description||r.role||r.program?.name||r.branch?.name||r.status||''}}</small></div><span v-if="r.is_active!==undefined" class="business-status">{{r.is_active?'Activo':'Inactivo'}}</span><span v-else class="record-id">#{{r.id}}</span></article></div><div v-else class="empty-inline">No hay registros todavía.</div></div>
 </div>
</section></template>
