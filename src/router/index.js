import { createRouter, createWebHistory } from 'vue-router'
import { getActiveSessionUser } from '@/composables/useAuth'
import { useToast } from '@/composables/useToast'

import HomeView from '../views/HomeView.vue'
import SearchView from '../views/SearchView.vue'
import ItemDetailView from '../views/ItemDetailView.vue'
import CartView from '../views/CartView.vue'
import AuthView from '../views/AuthView.vue'
import HelpView from '../views/HelpView.vue'
import AboutView from '../views/AboutView.vue'
import PolicyView from '../views/PolicyView.vue'

import ProfileView from '../views/user/ProfileView.vue'
import VerifyIdentityView from '../views/user/VerifyIdentityView.vue'
import ContractView from '../views/user/ContractView.vue'

import LenderRegisterView from '../views/lender/LenderRegisterView.vue'
import LenderDashboardView from '../views/lender/LenderDashboardView.vue'
import AdminDashboardView from '../views/admin/AdminDashboardView.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/search', name: 'search', component: SearchView },
  { path: '/item/:id', name: 'item-detail', component: ItemDetailView },
  { path: '/cart', name: 'cart', component: CartView },
  { path: '/auth', name: 'auth', component: AuthView },
  { path: '/help', name: 'help', component: HelpView },
  { path: '/about', name: 'about', component: AboutView },
  { path: '/policy', name: 'policy', component: PolicyView },

  // Authenticated User Routes
  { path: '/profile', name: 'profile', component: ProfileView, meta: { requiresAuth: true } },
  { path: '/verify', name: 'verify', component: VerifyIdentityView, meta: { requiresAuth: true } },
  { path: '/contract', name: 'contract', component: ContractView, meta: { requiresAuth: true } },

  // Lender Routes
  { path: '/lender/register', name: 'lender-register', component: LenderRegisterView, meta: { requiresAuth: true } },
  { path: '/lender/dashboard', name: 'lender-dashboard', component: LenderDashboardView, meta: { requiresAuth: true, role: 'lender' } },

  // Admin Routes
  { path: '/admin/dashboard', name: 'admin-dashboard', component: AdminDashboardView, meta: { requiresAuth: true, role: 'admin' } },

  // Fallback
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior() {
    return { top: 0 }
  },
})

router.beforeEach((to, _from, next) => {
  const sessionUser = getActiveSessionUser()
  const toast = useToast()

  if (sessionUser && to.path === '/auth') {
    return next('/')
  }

  if (to.meta.requiresAuth && !sessionUser) {
    toast.warning('กรุณาเข้าสู่ระบบก่อนใช้งานหน้านี้')
    return next({ path: '/auth', query: { redirect: to.fullPath } })
  }

  if (to.meta.role && sessionUser) {
    const allowed =
      sessionUser.role === to.meta.role ||
      (to.meta.role === 'lender' && sessionUser.role === 'admin')
    if (!allowed) {
      toast.error('บัญชีของคุณไม่มีสิทธิ์เข้าถึงหน้านี้')
      return next('/')
    }
  }

  next()
})

export default router