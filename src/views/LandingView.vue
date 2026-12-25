<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import QRCode from 'qrcode'
import BrandLogo from '../components/BrandLogo.vue'
import AppIcon from '../components/AppIcon.vue'
import mascota from '../assets/loopi-mascota.webp'

/* Contacto: todos los botones llevan a WhatsApp con un mensaje ya escrito. */
const WA_NUMBER = '51940182733'
const wa = (text) => 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(text)
const contact = {
  info: wa('Hola, quiero información de LOOPI CLUB para mi heladería.'),
  price: wa('Hola, quiero saber cuánto cuesta LOOPI CLUB para mi heladería.'),
  help: wa('Hola, tengo una consulta sobre LOOPI CLUB.'),
}

const loop = [
  { icon: 'pin', title: 'Visita', text: 'Tu cliente muestra su QR personal en el mostrador cuando compra.' },
  { icon: 'star', title: 'Acumula', text: 'Cada compra suma sellos a su tarjeta, con las reglas que tú defines.' },
  { icon: 'gift', title: 'Disfruta', text: 'Al completar su tarjeta canjea su premio y vuelve a empezar.' },
]

const features = [
  { icon: 'sparkle', title: 'Programas de sellos a tu medida', text: 'Los sellos se ganan por monto de compra o por productos específicos de tu catálogo. Tú eliges cuántos completan la tarjeta.' },
  { icon: 'qr', title: 'Compras registradas con QR', text: 'Escaneas el QR del cliente, eliges la sucursal, ingresas el monto y los sellos se suman solos.' },
  { icon: 'gift', title: 'Premios y canjes', text: 'Publica tus recompensas con su costo en sellos y registra cada canje con su historial.' },
  { icon: 'pin', title: 'Varias sucursales', text: 'Registra todos tus locales y sabe en cuál se hizo cada compra.' },
  { icon: 'team', title: 'Tu equipo, con roles', text: 'Da acceso a administradores, encargados y personal. Cada uno ve solo lo que necesita.' },
  { icon: 'users', title: 'Clientes y tarjetas', text: 'Consulta a tus clientes, sus ciclos de sellos y su historial de compras y canjes.' },
]

const customerPoints = [
  'Se unen en segundos: escanean tu QR o abren tu enlace e ingresan con su teléfono.',
  'Ven su tarjeta de sellos, sus premios y cuánto les falta, desde el celular.',
  'Tienen su propio QR personal para mostrar en el mostrador.',
  'Tú compartes tu QR: lo descargas, lo muestras en pantalla o lo envías por WhatsApp.',
]

const start = [
  { title: 'Escríbenos', text: 'Cuéntanos cómo es tu heladería: cuántos locales tienes y qué premio quieres dar.' },
  { title: 'Crea tu club', text: 'Te damos tu cuenta y configuras tu programa de sellos, tus premios y los accesos de tu equipo.' },
  { title: 'Pon tu QR en el mostrador', text: 'Muéstralo o imprímelo y tus clientes empiezan a sumar sellos desde su próxima compra.' },
]

const faqs = [
  { q: '¿Mis clientes tienen que descargar una aplicación?', a: 'No. Se unen desde el navegador de su celular escaneando tu QR o abriendo tu enlace. Ahí ven su tarjeta de sellos y su QR personal.' },
  { q: '¿Cómo se registra una compra?', a: 'Escaneas el QR personal del cliente con la cámara (si tu navegador lo permite) o pegas su código. Eliges la sucursal y el programa, ingresas el monto y los sellos se suman automáticamente.' },
  { q: '¿Cómo se ganan los sellos?', a: 'Tú decides: por monto de compra o por productos específicos de tu catálogo. También defines cuántos sellos completan la tarjeta y qué premios se pueden canjear.' },
  { q: '¿Sirve para varias sucursales y para mi equipo?', a: 'Sí. Registras todos tus locales y das acceso a tu equipo con distintos roles: administrador, encargado o personal. Cada rol ve solo lo que necesita.' },
  { q: '¿Cuánto cuesta?', a: 'Depende del tamaño de tu heladería. Escríbenos por WhatsApp y te enviamos una propuesta.' },
]

const stamps = Array.from({ length: 10 }, (_, i) => i + 1)
const filled = 7

const page = ref(null)
const qr = ref('')
const showFloat = ref(false)
let observer = null
let prevTitle = ''
let prevDescription = null
const descriptionTag = () => document.querySelector('meta[name="description"]')

function onScroll() { showFloat.value = window.scrollY > 640 }

onMounted(async () => {
  prevTitle = document.title
  prevDescription = descriptionTag()?.getAttribute('content') ?? null
  document.title = 'LOOPI CLUB | Tarjeta de sellos digital para heladerías'
  descriptionTag()?.setAttribute('content', 'Fideliza a los clientes de tu heladería con sellos digitales. Programas por monto o por producto, QR personal, premios, canjes y varias sucursales.')

  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()

  const items = page.value ? [...page.value.querySelectorAll('[data-reveal]')] : []
  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add('is-in'); observer.unobserve(entry.target) }
      })
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' })
    page.value?.classList.add('is-ready')
    items.forEach((el) => observer.observe(el))
  }

  try {
    qr.value = await QRCode.toDataURL('https://heladerias-fidelizacion.vercel.app/landing', {
      width: 360, margin: 1, errorCorrectionLevel: 'M', color: { dark: '#281239', light: '#ffffff' },
    })
  } catch { qr.value = '' }
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  observer?.disconnect()
  document.title = prevTitle
  if (prevDescription !== null) descriptionTag()?.setAttribute('content', prevDescription)
})
</script>

<template>
  <div ref="page" class="lp">
    <a class="lp-skip" href="#contenido">Saltar al contenido</a>

    <header class="lp-header">
      <div class="lp-wrap lp-header-in">
        <a href="#inicio" aria-label="LOOPI CLUB, ir al inicio"><BrandLogo class="lp-logo" /></a>
        <nav class="lp-nav" aria-label="Principal">
          <a href="#como-funciona">Cómo funciona</a>
          <a href="#negocio">Para tu heladería</a>
          <a href="#clientes">Para tus clientes</a>
          <a href="#preguntas">Preguntas</a>
        </nav>
        <div class="lp-header-actions">
          <RouterLink class="lp-login" to="/login">Ingresar</RouterLink>
          <a class="button button-accent button-small" :href="contact.info" target="_blank" rel="noopener">Pedir información</a>
        </div>
      </div>
    </header>

    <main id="contenido">
      <!-- ============ HERO ============ -->
      <section id="inicio" class="lp-hero">
        <div class="lp-wrap lp-hero-grid">
          <div class="lp-hero-copy">
            <p class="lp-eyebrow"><AppIcon name="cone" :size="16" />Fidelización para heladerías</p>
            <h1>Cada visita los trae <em>de vuelta.</em></h1>
            <p class="lp-lead">LOOPI CLUB es la tarjeta de sellos digital de tu heladería. Tus clientes suman sellos con cada compra y canjean premios, y tú lo administras todo desde un solo panel.</p>
            <div class="lp-hero-actions">
              <a class="button lp-btn-yellow lp-btn-lg" :href="contact.info" target="_blank" rel="noopener"><AppIcon name="chat" />Quiero LOOPI CLUB en mi heladería</a>
              <a class="button lp-btn-ghost lp-btn-lg" href="#como-funciona">Ver cómo funciona</a>
            </div>
            <ul class="lp-checks">
              <li><AppIcon name="check" :size="18" />Sin app que descargar</li>
              <li><AppIcon name="check" :size="18" />Sellos por monto o por producto</li>
              <li><AppIcon name="check" :size="18" />Varias sucursales y equipo con roles</li>
            </ul>
          </div>

          <div class="lp-stage" aria-hidden="true">
            <div class="lp-phone">
              <span class="lp-notch"></span>
              <div class="lp-screen">
                <BrandLogo class="lp-ph-logo" />
                <div class="lp-ph-hero">
                  <small><AppIcon name="cone" :size="14" />Tu Heladería</small>
                  <b>{{ filled }}</b>
                  <span>sellos disponibles</span>
                </div>
                <div class="lp-ph-card">
                  <header><strong>Tarjeta de sellos</strong><em>{{ filled }}<span>/10</span></em></header>
                  <div class="lp-ph-grid">
                    <span v-for="n in stamps" :key="n" :class="{ on: n <= filled }"><AppIcon v-if="n <= filled" name="star" :size="13" /><template v-else>{{ n }}</template></span>
                  </div>
                  <div class="lp-ph-bar"><i></i></div>
                  <p>Te faltan 3 sellos para tu premio</p>
                </div>
              </div>
            </div>
            <div class="lp-chip lp-chip-a"><i><AppIcon name="check" :size="16" /></i>Compra registrada · +1 sello</div>
            <div class="lp-chip lp-chip-b"><i><AppIcon name="gift" :size="16" /></i>¡Premio desbloqueado!</div>
            <img class="lp-mascot" :src="mascota" alt="" width="327" height="240">
          </div>
        </div>
        <p class="lp-wrap lp-example">Ilustración con datos de ejemplo.</p>
      </section>

      <!-- ============ CÓMO FUNCIONA ============ -->
      <section id="como-funciona" class="lp-section">
        <div class="lp-wrap">
          <header class="lp-head" data-reveal>
            <p class="lp-kicker">Cómo funciona</p>
            <h2>Un ciclo simple que <em>se repite.</em></h2>
            <p class="lp-sub">Visita, acumula y disfruta. Así tus clientes encuentran un motivo más para volver.</p>
          </header>
          <ol class="lp-loop">
            <li v-for="(item, i) in loop" :key="item.title" class="lp-loop-card" data-reveal :style="{ '--d': i * 90 + 'ms' }">
              <span class="lp-loop-icon"><AppIcon :name="item.icon" :size="26" /></span>
              <b class="lp-loop-n">{{ i + 1 }}</b>
              <h3>{{ item.title }}</h3>
              <p>{{ item.text }}</p>
            </li>
          </ol>
        </div>
      </section>

      <!-- ============ PARA TU HELADERÍA ============ -->
      <section id="negocio" class="lp-section lp-section-white">
        <div class="lp-wrap">
          <header class="lp-head" data-reveal>
            <p class="lp-kicker">Para tu heladería</p>
            <h2>Todo tu programa de fidelización, <em>en un solo panel.</em></h2>
            <p class="lp-sub">Configura tus reglas, registra compras en segundos y mira cómo vuelven tus clientes.</p>
          </header>
          <div class="lp-features">
            <article v-for="(f, i) in features" :key="f.title" class="lp-feature" data-reveal :style="{ '--d': (i % 3) * 80 + 'ms' }">
              <span class="lp-feature-icon"><AppIcon :name="f.icon" :size="24" /></span>
              <h3>{{ f.title }}</h3>
              <p>{{ f.text }}</p>
            </article>
          </div>
        </div>
      </section>

      <!-- ============ PARA TUS CLIENTES ============ -->
      <section id="clientes" class="lp-section">
        <div class="lp-wrap lp-split">
          <div class="lp-poster-wrap" data-reveal>
            <div class="lp-poster" aria-hidden="true">
              <img class="lp-poster-mascot" :src="mascota" alt="" width="327" height="240">
              <p>Escanea y únete al club de</p>
              <h3>Tu Heladería</h3>
              <div class="lp-poster-qr"><img v-if="qr" :src="qr" alt="" width="180" height="180"></div>
              <strong>Visita, acumula y disfruta.</strong>
            </div>
            <p class="lp-example lp-example-center">Ejemplo del QR que pones en tu mostrador.</p>
          </div>
          <div class="lp-split-copy" data-reveal>
            <p class="lp-kicker">Para tus clientes</p>
            <h2>Una tarjeta que <em>siempre llevan consigo.</em></h2>
            <p class="lp-sub">Se acabaron las tarjetas de cartón que se pierden en la billetera. Su tarjeta vive en el celular.</p>
            <ul class="lp-points">
              <li v-for="p in customerPoints" :key="p"><span><AppIcon name="check" :size="16" /></span>{{ p }}</li>
            </ul>
            <p class="lp-note"><AppIcon name="sparkle" :size="18" />No necesitan instalar nada: todo funciona desde el navegador de su celular.</p>
          </div>
        </div>
      </section>

      <!-- ============ EMPEZAR ============ -->
      <section id="empezar" class="lp-section lp-section-soft">
        <div class="lp-wrap">
          <header class="lp-head" data-reveal>
            <p class="lp-kicker">Empieza hoy</p>
            <h2>Tu club listo en <em>tres pasos.</em></h2>
          </header>
          <ol class="lp-start">
            <li v-for="(s, i) in start" :key="s.title" data-reveal :style="{ '--d': i * 90 + 'ms' }">
              <span class="lp-start-n">{{ i + 1 }}</span>
              <h3>{{ s.title }}</h3>
              <p>{{ s.text }}</p>
            </li>
          </ol>
          <div class="lp-center" data-reveal>
            <a class="button button-accent lp-btn-lg" :href="contact.info" target="_blank" rel="noopener"><AppIcon name="chat" />Escríbenos por WhatsApp</a>
          </div>
        </div>
      </section>

      <!-- ============ PREGUNTAS ============ -->
      <section id="preguntas" class="lp-section lp-section-white">
        <div class="lp-wrap lp-faq">
          <header class="lp-faq-head" data-reveal>
            <p class="lp-kicker">Preguntas frecuentes</p>
            <h2>Lo que más <em>nos preguntan.</em></h2>
            <p class="lp-sub">¿Tienes otra duda? Escríbenos y te respondemos directo.</p>
            <a class="button button-secondary" :href="contact.help" target="_blank" rel="noopener"><AppIcon name="chat" />Hacer una consulta</a>
          </header>
          <div class="lp-faq-list" data-reveal>
            <details v-for="(item, i) in faqs" :key="item.q" :open="i === 0">
              <summary>{{ item.q }}</summary>
              <p>{{ item.a }}</p>
            </details>
          </div>
        </div>
      </section>

      <!-- ============ CTA FINAL ============ -->
      <section class="lp-final">
        <div class="lp-wrap">
          <div class="lp-final-card" data-reveal>
            <img class="lp-final-mascot" :src="mascota" alt="" width="327" height="240">
            <div>
              <h2>Dale a tus clientes una razón <em>para volver.</em></h2>
              <p>Cuéntanos de tu heladería y te explicamos cómo funcionaría LOOPI CLUB en tu negocio. Sin compromiso.</p>
              <div class="lp-final-actions">
                <a class="button lp-btn-yellow lp-btn-lg" :href="contact.info" target="_blank" rel="noopener"><AppIcon name="chat" />Hablar por WhatsApp</a>
                <a class="button lp-btn-ghost lp-btn-lg" :href="contact.price" target="_blank" rel="noopener">Consultar precios</a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>

    <footer class="lp-footer">
      <div class="lp-wrap lp-footer-in">
        <BrandLogo class="lp-footer-logo" />
        <p>© 2026 LOOPI CLUB · Visita, acumula y disfruta.</p>
        <nav aria-label="Enlaces del pie">
          <RouterLink to="/login">Ingresar al panel</RouterLink>
          <a :href="contact.help" target="_blank" rel="noopener">Contacto</a>
          <a href="#inicio">Volver arriba ↑</a>
        </nav>
      </div>
    </footer>

    <a class="lp-float" :class="{ 'is-visible': showFloat }" :href="contact.info" target="_blank" rel="noopener" aria-label="Escribir por WhatsApp" :tabindex="showFloat ? 0 : -1">
      <AppIcon name="chat" :size="26" /><span>Escríbenos</span>
    </a>
  </div>
</template>

<style scoped>
.lp{background:var(--cream);color:var(--text)}
.lp-wrap{width:min(1160px,100% - 40px);margin-inline:auto}
.lp-skip{position:absolute;left:12px;top:-60px;z-index:100;padding:10px 16px;border-radius:12px;background:var(--yellow);color:var(--purple-dark);font-weight:700;transition:top .2s}
.lp-skip:focus{top:12px}

/* ---------- Encabezado ---------- */
.lp-header{position:sticky;top:0;z-index:40;background:rgb(255 248 239 / .92);border-bottom:1px solid var(--line);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}
.lp-header-in{display:flex;align-items:center;justify-content:space-between;gap:16px;height:68px}
.lp-logo{width:104px;height:auto}
.lp-nav{display:none;gap:28px;font-weight:600;font-size:.95rem;color:var(--purple)}
.lp-nav a{padding:8px 2px;border-bottom:2px solid transparent;transition:border-color .2s}
.lp-nav a:hover{border-bottom-color:var(--pink)}
.lp-header-actions{display:flex;align-items:center;gap:12px}
.lp-login{display:inline-flex;align-items:center;min-height:44px;padding:0 6px;font-weight:700;font-size:.92rem;color:var(--purple)}
.lp-login:hover{text-decoration:underline;text-underline-offset:4px}

/* ---------- Botones propios de la landing ---------- */
.lp-btn-lg{min-height:54px;padding:12px 26px;font-size:1.02rem}
.lp-btn-yellow{background:var(--yellow);color:var(--purple-dark);box-shadow:0 10px 24px rgb(255 181 27 / .3)}
.lp-btn-yellow:hover{background:#FFC444}
.lp-btn-ghost{border-color:rgb(255 255 255 / .4);color:var(--white)}
.lp-btn-ghost:hover{background:rgb(255 255 255 / .1);border-color:var(--white)}

/* ---------- Hero ---------- */
.lp-hero{position:relative;overflow:hidden;background:var(--purple);color:#E8D9F2;border-radius:0 0 32px 32px}
.lp-hero::before{content:"";position:absolute;inset:0;background:radial-gradient(55% 60% at 88% 18%,rgb(245 47 145 / .4),transparent 70%),radial-gradient(45% 50% at 0% 100%,rgb(255 181 27 / .18),transparent 70%)}
.lp-hero-grid{position:relative;display:grid;gap:36px;align-items:center;padding-block:40px 24px}
.lp-eyebrow{display:inline-flex;align-items:center;gap:8px;padding:7px 14px;border-radius:99px;background:rgb(255 255 255 / .12);color:var(--yellow);font-weight:700;font-size:.85rem}
.lp-hero h1{margin:18px 0 16px;color:var(--white);font-size:clamp(2.4rem,7vw,4.3rem);font-weight:900;line-height:1.04;letter-spacing:-.02em}
.lp-hero h1 em,.lp h2 em,.lp-final h2 em{font-style:normal;color:var(--yellow)}
.lp-lead{max-width:54ch;font-size:clamp(1.05rem,2.2vw,1.2rem);line-height:1.6}
.lp-hero-actions{display:flex;flex-wrap:wrap;gap:12px;margin:28px 0 24px}
.lp-checks{display:grid;gap:10px;margin:0;padding:0;list-style:none;font-weight:600;font-size:.95rem}
.lp-checks li{display:flex;align-items:center;gap:10px}
.lp-checks .icon{padding:3px;border-radius:50%;background:rgb(255 181 27 / .22);color:var(--yellow)}
.lp-example{position:relative;margin-top:0;padding-bottom:22px;font-size:.8rem;color:#C9B2DA}
.lp-example-center{text-align:center;color:var(--muted-ink);padding-bottom:0;margin-top:14px}

.lp-stage{position:relative;display:grid;place-items:center;min-height:470px}
.lp-phone{position:relative;width:min(272px,74vw);aspect-ratio:9 / 18.4;padding:9px;border-radius:38px;background:#1A0B26;border:2px solid rgb(255 255 255 / .14);box-shadow:0 34px 60px rgb(0 0 0 / .38);transform:rotate(3deg)}
.lp-notch{position:absolute;top:14px;left:50%;z-index:2;width:72px;height:18px;border-radius:99px;background:#1A0B26;transform:translateX(-50%)}
.lp-screen{height:100%;padding:34px 12px 12px;overflow:hidden;border-radius:30px;background:var(--cream);color:var(--text)}
.lp-ph-logo{display:block;width:78px;height:auto;margin:0 auto 8px}
.lp-ph-hero{display:grid;gap:0;padding:12px 14px;border-radius:18px;background:var(--purple);color:#EBDDF4}
.lp-ph-hero small{display:flex;align-items:center;gap:6px;font-size:.72rem;font-weight:700;color:var(--white)}
.lp-ph-hero b{font:900 2.8rem/1.05 var(--font-display);color:var(--yellow)}
.lp-ph-hero span{font-size:.78rem}
.lp-ph-card{margin-top:10px;padding:12px;border-radius:16px;background:var(--white);border:1px solid var(--line)}
.lp-ph-card header{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:.74rem}
.lp-ph-card header em{font:900 1.15rem var(--font-display);font-style:normal;color:var(--purple)}
.lp-ph-card header em span{font-size:.7rem;color:var(--muted)}
.lp-ph-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:5px;margin:10px 0}
.lp-ph-grid span{display:grid;place-items:center;aspect-ratio:1;border:1.5px dashed var(--field-line);border-radius:50%;font-size:.62rem;font-weight:700;color:var(--muted)}
.lp-ph-grid span.on{border:0;background:var(--yellow);color:var(--purple-dark)}
.lp-ph-bar{height:6px;border-radius:99px;background:var(--purple-soft);overflow:hidden}
.lp-ph-bar i{display:block;width:70%;height:100%;border-radius:inherit;background:var(--pink)}
.lp-ph-card p{margin-top:8px;font-size:.7rem;font-weight:700;color:var(--purple)}

.lp-chip{position:absolute;z-index:3;display:flex;align-items:center;gap:9px;padding:8px 14px 8px 8px;border-radius:99px;background:var(--white);color:var(--purple-dark);font-weight:700;font-size:.8rem;white-space:nowrap;box-shadow:0 14px 28px rgb(0 0 0 / .26);animation:lp-bob 5s ease-in-out infinite}
.lp-chip i{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--pink-soft);color:var(--pink-ink)}
.lp-chip-a{top:9%;left:0}
.lp-chip-b{right:0;bottom:15%;background:var(--yellow);animation-delay:-2.5s}
.lp-chip-b i{background:rgb(255 255 255 / .6);color:var(--purple-dark)}
.lp-mascot{position:absolute;left:2%;bottom:4%;z-index:3;width:92px;height:auto;animation:lp-bob 3.2s ease-in-out infinite}

/* ---------- Secciones ---------- */
.lp-section{padding-block:clamp(56px,9vw,104px)}
.lp-section-white{background:var(--white)}
.lp-section-soft{background:var(--purple-soft)}
.lp-head{max-width:700px;margin-bottom:clamp(28px,5vw,48px)}
.lp-kicker{display:inline-flex;align-items:center;gap:10px;font-weight:800;font-size:.82rem;letter-spacing:.12em;text-transform:uppercase;color:var(--pink-ink)}
.lp-kicker::before{content:"";width:26px;height:3px;border-radius:3px;background:currentColor}
.lp h2{margin:12px 0 14px;font-size:clamp(1.9rem,4.6vw,3rem);font-weight:900;line-height:1.1;letter-spacing:-.02em}
.lp h2 em{color:var(--pink-ink)}
.lp-sub{max-width:58ch;font-size:clamp(1rem,1.8vw,1.15rem);line-height:1.6;color:var(--muted-ink)}
.lp-center{display:flex;justify-content:center;margin-top:36px}

/* Cómo funciona */
.lp-loop{display:grid;gap:16px;margin:0;padding:0;list-style:none}
.lp-loop-card{position:relative;padding:28px 24px;border-radius:24px;background:var(--white);border:1px solid var(--line);box-shadow:var(--shadow)}
.lp-loop-icon{display:grid;place-items:center;width:56px;height:56px;border-radius:50%;background:var(--pink);color:var(--white)}
.lp-loop-n{position:absolute;top:18px;right:22px;font:900 3.4rem/1 var(--font-display);color:var(--purple-soft)}
.lp-loop-card h3{margin:18px 0 6px;font-size:1.35rem}
.lp-loop-card p{color:var(--muted-ink)}

/* Funciones */
.lp-features{display:grid;gap:14px}
.lp-feature{padding:24px;border-radius:22px;background:var(--cream);border:1px solid var(--line);transition:transform .25s,box-shadow .25s}
.lp-feature:hover{transform:translateY(-3px);box-shadow:var(--shadow)}
.lp-feature-icon{display:grid;place-items:center;width:50px;height:50px;border-radius:16px;background:var(--purple);color:var(--yellow)}
.lp-feature h3{margin:16px 0 6px;font-size:1.15rem}
.lp-feature p{color:var(--muted-ink);font-size:.98rem}

/* Clientes */
.lp-split{display:grid;gap:44px;align-items:center}
.lp-poster-wrap{display:grid;justify-items:center}
.lp-poster{position:relative;display:grid;justify-items:center;gap:6px;width:min(340px,100%);padding:70px 26px 26px;border-radius:32px;background:var(--purple);color:#EBDDF4;text-align:center;box-shadow:0 26px 50px rgb(75 23 107 / .3);transform:rotate(-2.5deg)}
.lp-poster-mascot{position:absolute;top:-34px;left:50%;width:100px;height:auto;transform:translateX(-50%);animation:lp-bob 3.2s ease-in-out infinite}
.lp-poster p{font-size:.95rem}
.lp-poster h3{margin-bottom:8px;font-size:1.9rem;font-weight:900;color:var(--white)}
.lp-poster-qr{padding:14px;border-radius:22px;background:var(--white)}
.lp-poster-qr img{width:190px;height:190px}
.lp-poster-qr:empty{width:218px;height:218px}
.lp-poster strong{margin-top:10px;font-family:var(--font-display);font-size:1.05rem;color:var(--yellow)}
.lp-points{display:grid;gap:14px;margin:24px 0;padding:0;list-style:none}
.lp-points li{display:flex;align-items:flex-start;gap:12px;font-weight:500;line-height:1.5}
.lp-points li>span{display:grid;place-items:center;flex:none;width:26px;height:26px;margin-top:-1px;border-radius:50%;background:var(--yellow);color:var(--purple-dark)}
.lp-note{display:flex;align-items:center;gap:12px;padding:14px 18px;border-radius:16px;background:var(--yellow-soft);color:var(--yellow-ink);font-weight:700}
.lp-note .icon{flex:none}

/* Pasos */
.lp-start{display:grid;gap:16px;margin:0;padding:0;list-style:none}
.lp-start li{padding:26px 24px;border-radius:24px;background:var(--white);border:1px solid var(--line)}
.lp-start-n{display:grid;place-items:center;width:46px;height:46px;border-radius:50%;background:var(--purple);color:var(--yellow);font:900 1.3rem var(--font-display)}
.lp-start h3{margin:16px 0 6px;font-size:1.25rem}
.lp-start p{color:var(--muted-ink)}

/* Preguntas */
.lp-faq{display:grid;gap:32px;align-items:start}
.lp-faq-head .button{margin-top:22px}
.lp-faq-list{display:grid;gap:12px}
.lp-faq-list details{border-radius:18px;background:var(--cream);border:1px solid var(--line);transition:background-color .2s,border-color .2s}
.lp-faq-list details[open]{background:var(--white);border-color:var(--field-line);box-shadow:var(--shadow)}
.lp-faq-list summary{position:relative;padding:18px 58px 18px 20px;list-style:none;cursor:pointer;font-weight:700;line-height:1.4;color:var(--purple-dark)}
.lp-faq-list summary::-webkit-details-marker{display:none}
.lp-faq-list summary::after{content:"+";position:absolute;right:16px;top:50%;display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:var(--purple-soft);color:var(--purple);font-size:1.3rem;line-height:1;transform:translateY(-50%)}
.lp-faq-list details[open] summary::after{content:"–";background:var(--yellow);color:var(--purple-dark)}
.lp-faq-list details p{padding:0 20px 20px;color:var(--muted-ink)}

/* CTA final */
.lp-final{padding-block:clamp(48px,8vw,88px)}
.lp-final-card{position:relative;display:grid;gap:26px;align-items:center;padding:clamp(28px,5vw,56px);overflow:hidden;border-radius:32px;background:var(--purple);color:#E8D9F2;box-shadow:0 28px 56px rgb(75 23 107 / .28)}
.lp-final-card::before{content:"";position:absolute;inset:0;background:radial-gradient(50% 70% at 100% 0%,rgb(245 47 145 / .4),transparent 70%)}
.lp-final-card>*{position:relative}
.lp-final-mascot{width:clamp(100px,22vw,170px);height:auto;animation:lp-bob 3.4s ease-in-out infinite}
.lp-final h2{margin:0 0 12px;color:var(--white)}
.lp-final h2 em{color:var(--yellow)}
.lp-final p{max-width:52ch;font-size:1.08rem;line-height:1.6}
.lp-final-actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:24px}

/* Pie */
.lp-footer{border-top:1px solid var(--line);background:var(--white)}
.lp-footer-in{display:grid;gap:16px;justify-items:start;padding-block:28px calc(28px + 64px);font-size:.9rem;color:var(--muted-ink)}
.lp-footer-logo{width:96px;height:auto}
.lp-footer nav{display:flex;flex-wrap:wrap;gap:6px 22px;font-weight:700;color:var(--purple)}
.lp-footer nav a{display:inline-flex;align-items:center;min-height:44px}
.lp-footer nav a:hover{text-decoration:underline;text-underline-offset:4px}

/* Botón flotante */
.lp-float{position:fixed;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));z-index:45;display:inline-flex;align-items:center;gap:10px;height:56px;padding:0 20px 0 16px;border-radius:99px;background:var(--pink-ink);color:var(--white);font-weight:800;box-shadow:0 12px 28px rgb(196 22 108 / .45);opacity:0;pointer-events:none;transform:translateY(14px);transition:opacity .3s,transform .3s}
.lp-float.is-visible{opacity:1;pointer-events:auto;transform:none}
.lp-float:hover{background:#A80F5B}

/* Animación de entrada */
.lp.is-ready [data-reveal]{opacity:0;transform:translateY(18px);transition:opacity .6s ease,transform .6s ease;transition-delay:var(--d,0ms)}
.lp.is-ready [data-reveal].is-in{opacity:1;transform:none}
@keyframes lp-bob{50%{transform:translateY(-7px)}}

/* ---------- Pantallas medianas y grandes ---------- */
@media(min-width:640px){
  .lp-loop,.lp-start{grid-template-columns:repeat(3,minmax(0,1fr))}
  .lp-features{grid-template-columns:repeat(2,minmax(0,1fr))}
  .lp-final-card{grid-template-columns:auto 1fr}
}
@media(min-width:900px){
  .lp-nav{display:flex}
  .lp-logo{width:116px}
  .lp-hero{border-radius:0 0 48px 48px}
  .lp-hero-grid{grid-template-columns:1.08fr .92fr;padding-block:64px 32px}
  .lp-features{grid-template-columns:repeat(3,minmax(0,1fr))}
  .lp-split{grid-template-columns:.9fr 1.1fr;gap:72px}
  .lp-faq{grid-template-columns:.8fr 1.2fr;gap:64px}
  .lp-faq-head{position:sticky;top:100px}
  .lp-footer-in{grid-template-columns:auto 1fr auto;align-items:center;justify-items:start;gap:28px;padding-bottom:28px}
}
@media(max-width:520px){
  .lp-header-actions .button{padding:6px 12px;font-size:.8rem}
  .lp-hero-actions .button{width:100%}
  .lp-float{width:56px;padding:0;justify-content:center}
  .lp-float span{display:none}
  .lp-chip{font-size:.74rem}
  .lp-chip-a{left:-4px}
  .lp-chip-b{right:-4px}
}
@media(prefers-reduced-motion:reduce){
  .lp *,.lp *::before,.lp *::after{animation:none!important;transition-duration:.01ms!important;transition-delay:0ms!important}
  .lp.is-ready [data-reveal]{opacity:1;transform:none}
}
</style>
