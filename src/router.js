import { createRouter, createWebHistory } from 'vue-router'
import { getAccessToken, getCustomerToken } from './api'
import LoginView from './views/LoginView.vue'
import DashboardView from './views/DashboardView.vue'
import ModuleView from './views/ModuleView.vue'
import CustomerQrView from './views/CustomerQrView.vue'
import CustomerAccountView from './views/CustomerAccountView.vue'
import AffiliateView from './views/AffiliateView.vue'
import AdministratorsView from './views/AdministratorsView.vue'
import StaffView from './views/StaffView.vue'
import AccountSettingsView from './views/AccountSettingsView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login', name: 'login', component: LoginView, meta: { guestOnly: true } },
    { path: '/club/:slug', name: 'customer-club', component: CustomerQrView },
    { path: '/club/:slug/mi-cuenta', name: 'customer-account', component: CustomerAccountView, meta: { customerAuth: true } },
    { path: '/', redirect: '/panel' },
    { path: '/panel', name: 'dashboard', component: DashboardView, meta: { requiresAuth: true } },
    { path: '/panel/afiliacion', name: 'affiliate', component: AffiliateView, meta: { requiresAuth: true } },
    { path: '/panel/administradores', name: 'administrators', component: AdministratorsView, meta: { requiresAuth: true } },
    { path: '/panel/personal', name: 'staff', component: StaffView, meta: { requiresAuth: true } },
    { path: '/panel/cuenta', name: 'account-settings', component: AccountSettingsView, meta: { requiresAuth: true } },
    { path: '/panel/:module', name: 'module', component: ModuleView, meta: { requiresAuth: true } },
    { path: '/landing', name: 'landing', component: () => import('./views/LandingView.vue') },
  { path: '/:pathMatch(.*)*', redirect: '/panel' },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

router.beforeEach((to) => {
  const authenticated = Boolean(getAccessToken())
  const customerAuthenticated = Boolean(getCustomerToken())
  if (to.meta.customerAuth && !customerAuthenticated) return { name: 'customer-club', params: { slug: to.params.slug } }
  if (to.name === 'customer-club' && customerAuthenticated) return { name: 'customer-account', params: { slug: to.params.slug } }
  if (to.meta.requiresAuth && !authenticated) return { name: 'login' }
  if (to.meta.requiresAuth && authenticated) {
    const saved = JSON.parse(sessionStorage.getItem('heladerias_club_user') || '{}')
    const isSuperAdmin = saved.is_superadmin === true || saved.is_superadmin === 1 || saved.is_superadmin === '1'
    const role = isSuperAdmin ? 'superadmin' : (saved.role || '')
    const module = to.params.module
    if (isSuperAdmin) {
      if (module && module !== 'negocios') return { name: 'dashboard' }
      if (to.name === 'affiliate' || to.name === 'staff') return { name: 'dashboard' }
    } else {
      if (to.name === 'administrators' || module === 'negocios') return { name: 'dashboard' }
      if (role === 'staff' && !['clientes','compras','canjes'].includes(module) && to.name !== 'dashboard' && to.name !== 'account-settings') return { name: 'dashboard' }
      if (role === 'manager' && ['personal','afiliacion','configuracion'].includes(module)) return { name: 'dashboard' }
      if (role === 'manager' && to.name === 'affiliate') return { name: 'dashboard' }
    }
  }
  if (to.meta.guestOnly && authenticated) return { name: 'dashboard' }
})

export default router
