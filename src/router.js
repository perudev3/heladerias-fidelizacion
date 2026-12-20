import { createRouter, createWebHistory } from 'vue-router'
import { getAccessToken, getCustomerToken } from './api'
import LoginView from './views/LoginView.vue'
import DashboardView from './views/DashboardView.vue'
import ModuleView from './views/ModuleView.vue'
import CustomerQrView from './views/CustomerQrView.vue'
import CustomerAccountView from './views/CustomerAccountView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login', name: 'login', component: LoginView, meta: { guestOnly: true } },
    { path: '/club/:slug', name: 'customer-club', component: CustomerQrView },
    { path: '/club/:slug/mi-cuenta', name: 'customer-account', component: CustomerAccountView, meta: { customerAuth: true } },
    { path: '/', redirect: '/panel' },
    { path: '/panel', name: 'dashboard', component: DashboardView, meta: { requiresAuth: true } },
    { path: '/panel/:module', name: 'module', component: ModuleView, meta: { requiresAuth: true } },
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
  if (to.meta.guestOnly && authenticated) return { name: 'dashboard' }
})

export default router
