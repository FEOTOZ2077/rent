<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { RouterView, RouterLink, useRouter, useRoute } from 'vue-router'
import { useAuth } from '@/composables/useAuth'
import { useCart } from '@/composables/useCart'
import { useToast } from '@/composables/useToast'
import ToastContainer from '@/components/ToastContainer.vue'
import SiteFooter from '@/components/SiteFooter.vue'

const router = useRouter()
const route = useRoute()
const { isAuthenticated, user, logout } = useAuth()
const { cartCount } = useCart()
const toast = useToast()

const headerSearch = ref('')
const isMobileMenuOpen = ref(false)
const isCategoryOpen = ref(false)
const isProfileMenuOpen = ref(false)

const categories = [
  'รถยนต์/ยานพาหนะ',
  'อสังหาริมทรัพย์',
  'กล้องและเลนส์',
  'อุปกรณ์แคมป์ปิ้ง',
  'ชุดออกงาน',
  'เครื่องมือช่าง',
  'อุปกรณ์เกมมิ่ง',
]

const showFooter = computed(() => route.path !== '/auth')

const handleHeaderSearch = () => {
  const q = headerSearch.value.trim()
  router.push(q ? { path: '/search', query: { q } } : { path: '/search' })
  isMobileMenuOpen.value = false
}

const goCategory = (cat) => {
  isCategoryOpen.value = false
  router.push({ path: '/search', query: { category: cat } })
}

const handleLogout = async () => {
  await logout()
  isMobileMenuOpen.value = false
  isProfileMenuOpen.value = false
  toast.info('ออกจากระบบเรียบร้อยแล้ว')
  router.push('/auth')
}

const closeMenus = (e) => {
  if (!e.target.closest('[data-dropdown]')) {
    isCategoryOpen.value = false
    isProfileMenuOpen.value = false
  }
}

onMounted(() => document.addEventListener('click', closeMenus))
onUnmounted(() => document.removeEventListener('click', closeMenus))

const roleLabel = computed(() => {
  if (user.role === 'admin') return 'ผู้ดูแลระบบ'
  if (user.role === 'lender') return 'ผู้ให้เช่า'
  return user.kycStatus === 'verified' ? 'ผู้เช่ายืนยันตัวตนแล้ว' : 'สมาชิกทั่วไป'
})
</script>

<template>
  <div class="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col">
    <ToastContainer />

    <!-- Header -->
    <header class="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/90">
      <!-- Top Utility Bar (Desktop) -->
      <div class="hidden md:block bg-brand-900 text-slate-200 text-xs">
        <div class="max-w-[1360px] mx-auto px-6 lg:px-10 h-9 flex items-center justify-between">
          <div class="flex items-center gap-5">
            <span class="text-slate-300">RentAll แพลตฟอร์มเช่ายืมสินค้าทุกประเภทอย่างปลอดภัย</span>
            <span class="text-slate-600">|</span>
            <RouterLink to="/policy" class="text-teal-300 hover:text-white transition font-medium">
              นโยบายเว็บไซต์ & เงื่อนไขการเช่า
            </RouterLink>
          </div>
          <div class="flex items-center gap-5">
            <RouterLink
              v-if="isAuthenticated && user.role === 'user' && user.kycStatus !== 'verified'"
              to="/verify"
              class="text-amber-300 hover:text-amber-200 font-semibold transition"
            >
              ยืนยันตัวตนเพื่อเช่าสินค้า →
            </RouterLink>
            <RouterLink
              v-if="!isAuthenticated || user.role === 'user'"
              to="/lender/register"
              class="hover:text-white transition"
            >
              สมัครเป็นผู้ให้เช่า
            </RouterLink>
            <RouterLink to="/help" class="hover:text-white transition">ศูนย์ช่วยเหลือ</RouterLink>
          </div>
        </div>
      </div>

      <!-- Main Navigation Bar (Desktop) -->
      <div class="hidden md:block">
        <div class="max-w-[1360px] mx-auto px-6 lg:px-10 h-18 py-3 flex items-center justify-between gap-6">
          <RouterLink to="/" class="flex items-center gap-2.5 text-2xl font-display font-extrabold text-brand-900 tracking-tight flex-shrink-0">
            <span class="w-9 h-9 rounded-xl bg-brand-900 text-white flex items-center justify-center text-lg shadow-sm">R</span>
            <span>Rent<span class="text-teal-600">All</span></span>
          </RouterLink>

          <!-- Working Search Form -->
          <form @submit.prevent="handleHeaderSearch" class="flex-1 max-w-xl">
            <div class="flex items-center bg-slate-100 rounded-xl border border-slate-200 focus-within:bg-white focus-within:border-teal-600 focus-within:ring-2 focus-within:ring-teal-600/15 transition">
              <svg class="w-4 h-4 text-slate-400 ml-3.5 flex-shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                v-model="headerSearch"
                type="search"
                aria-label="ค้นหาสินค้าเช่ายืม"
                placeholder="ค้นหากล้อง, รถยนต์, เต็นท์, เครื่องมือช่าง..."
                class="w-full bg-transparent px-3 py-2.5 text-sm text-slate-800 outline-none"
              />
              <button
                type="submit"
                class="btn-press mr-1.5 px-4 py-1.5 rounded-lg bg-brand-900 hover:bg-brand-800 text-white text-xs font-semibold"
              >
                ค้นหา
              </button>
            </div>
          </form>

          <!-- Right Actions & Role Portals -->
          <div class="flex items-center gap-2.5">
            <!-- Role Portal Button: Lender -->
            <RouterLink
              v-if="isAuthenticated && user.role === 'lender'"
              to="/lender/dashboard"
              class="btn-press inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-50 text-teal-800 border border-teal-200 hover:bg-teal-100 text-xs font-bold"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5" />
              </svg>
              หลังบ้านร้านค้า
            </RouterLink>

            <!-- Role Portal Button: Admin -->
            <RouterLink
              v-if="isAuthenticated && user.role === 'admin'"
              to="/admin/dashboard"
              class="btn-press inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 text-xs font-bold"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              หลังบ้านแอดมิน
            </RouterLink>

            <!-- Cart Button (Live Count) -->
            <RouterLink
              to="/cart"
              aria-label="ตะกร้าสินค้าเช่า"
              class="btn-press w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-200/70 relative"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              <span
                v-if="cartCount > 0"
                class="absolute -top-1.5 -right-1.5 bg-teal-600 text-white text-[10px] font-bold min-w-[20px] h-5 px-1 rounded-full flex items-center justify-center shadow-sm"
              >
                {{ cartCount }}
              </span>
            </RouterLink>

            <!-- Profile Dropdown -->
            <div v-if="isAuthenticated" class="relative" data-dropdown>
              <button
                @click="isProfileMenuOpen = !isProfileMenuOpen"
                class="btn-press flex items-center gap-2.5 bg-white pl-2 pr-3 py-1.5 rounded-xl border border-slate-200 hover:border-slate-300 shadow-sm"
              >
                <img :src="user.avatar" :alt="user.name" class="w-8 h-8 rounded-lg object-cover border border-slate-200" />
                <div class="text-left leading-tight">
                  <span class="block text-xs font-bold text-slate-800 max-w-[100px] truncate">{{ user.name }}</span>
                  <span class="block text-[10px] font-semibold text-teal-700">{{ roleLabel }}</span>
                </div>
                <svg class="w-4 h-4 text-slate-400 transition-transform" :class="isProfileMenuOpen ? 'rotate-180' : ''" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              <div
                v-if="isProfileMenuOpen"
                class="absolute right-0 mt-2 w-60 bg-white border border-slate-200 shadow-xl rounded-2xl py-2 z-50"
              >
                <div class="px-4 py-2.5 border-b border-slate-100">
                  <p class="text-sm font-bold text-slate-900 truncate">{{ user.name }}</p>
                  <p class="text-xs text-slate-500 truncate">{{ user.email }}</p>
                </div>

                <div class="py-1">
                  <RouterLink to="/profile" @click="isProfileMenuOpen = false" class="flex items-center gap-2.5 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
                    โปรไฟล์และบัญชีของฉัน
                  </RouterLink>
                  <RouterLink
                    v-if="user.role === 'user'"
                    to="/verify"
                    @click="isProfileMenuOpen = false"
                    class="flex items-center justify-between px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <span>ยืนยันตัวตนผู้เช่า (KYC)</span>
                    <span
                      :class="[
                        'text-[10px] font-bold px-2 py-0.5 rounded-full',
                        user.kycStatus === 'verified'
                          ? 'bg-emerald-100 text-emerald-700'
                          : user.kycStatus === 'pending'
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-slate-100 text-slate-600',
                      ]"
                    >
                      {{ user.kycStatus === 'verified' ? 'ยืนยันแล้ว' : user.kycStatus === 'pending' ? 'รอตรวจ' : 'ยังไม่ยืนยัน' }}
                    </span>
                  </RouterLink>
                  <RouterLink to="/contract" @click="isProfileMenuOpen = false" class="flex items-center gap-2.5 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
                    สัญญาเช่าของฉัน
                  </RouterLink>
                  <RouterLink
                    v-if="user.role === 'user'"
                    to="/lender/register"
                    @click="isProfileMenuOpen = false"
                    class="flex items-center gap-2.5 px-4 py-2 text-sm font-medium text-teal-700 hover:bg-teal-50"
                  >
                    สมัครเป็นผู้ให้เช่า / เปิดร้าน
                  </RouterLink>
                  <RouterLink
                    v-if="user.role === 'lender'"
                    to="/lender/dashboard"
                    @click="isProfileMenuOpen = false"
                    class="flex items-center gap-2.5 px-4 py-2 text-sm font-semibold text-teal-700 hover:bg-teal-50"
                  >
                    แผงควบคุมร้านค้า (Lender)
                  </RouterLink>
                  <RouterLink
                    v-if="user.role === 'admin'"
                    to="/admin/dashboard"
                    @click="isProfileMenuOpen = false"
                    class="flex items-center gap-2.5 px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50"
                  >
                    ศูนย์ควบคุมระบบ (Admin)
                  </RouterLink>
                </div>

                <div class="border-t border-slate-100 pt-1">
                  <button @click="handleLogout" class="w-full text-left px-4 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50 transition">
                    ออกจากระบบ
                  </button>
                </div>
              </div>
            </div>

            <RouterLink
              v-else
              to="/auth"
              class="btn-press px-5 py-2.5 rounded-xl bg-brand-900 hover:bg-brand-800 text-white text-sm font-semibold shadow-sm"
            >
              เข้าสู่ระบบ / สมัครสมาชิก
            </RouterLink>
          </div>
        </div>

        <!-- Secondary Sub-Nav -->
        <div class="border-t border-slate-100 bg-white">
          <div class="max-w-[1360px] mx-auto px-6 lg:px-10 h-11 flex items-center justify-between">
            <div class="relative" data-dropdown>
              <button
                @click="isCategoryOpen = !isCategoryOpen"
                class="btn-press inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200/70 text-slate-800 text-xs font-bold"
              >
                <svg class="w-4 h-4 text-teal-600" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
                หมวดหมู่สินค้าทั้งหมด
                <svg class="w-3.5 h-3.5 transition-transform" :class="isCategoryOpen ? 'rotate-180' : ''" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              <div
                v-if="isCategoryOpen"
                class="absolute left-0 top-10 w-60 bg-white border border-slate-200 shadow-xl rounded-xl py-1.5 z-50"
              >
                <button
                  v-for="cat in categories"
                  :key="cat"
                  @click="goCategory(cat)"
                  class="w-full text-left px-4 py-2 text-sm font-medium text-slate-700 hover:bg-teal-50 hover:text-teal-800 transition"
                >
                  {{ cat }}
                </button>
              </div>
            </div>

            <nav class="flex items-center gap-7 text-sm font-medium text-slate-600">
              <RouterLink to="/" class="hover:text-brand-900 [&.router-link-exact-active]:text-teal-700 [&.router-link-exact-active]:font-bold transition">หน้าแรก</RouterLink>
              <RouterLink to="/search" class="hover:text-brand-900 [&.router-link-active]:text-teal-700 [&.router-link-active]:font-bold transition">เช่าสินค้า</RouterLink>
              <RouterLink to="/contract" class="hover:text-brand-900 [&.router-link-active]:text-teal-700 [&.router-link-active]:font-bold transition">สัญญาเช่า</RouterLink>
              <RouterLink to="/policy" class="hover:text-brand-900 [&.router-link-active]:text-teal-700 [&.router-link-active]:font-bold transition">นโยบายเว็บไซต์</RouterLink>
              <RouterLink to="/help" class="hover:text-brand-900 [&.router-link-active]:text-teal-700 [&.router-link-active]:font-bold transition">ช่วยเหลือ</RouterLink>
              <RouterLink to="/about" class="hover:text-brand-900 [&.router-link-active]:text-teal-700 [&.router-link-active]:font-bold transition">เกี่ยวกับเรา</RouterLink>
            </nav>
          </div>
        </div>
      </div>

      <!-- Mobile Header -->
      <div class="md:hidden h-14 px-4 flex items-center justify-between bg-white">
        <div class="flex items-center gap-2.5">
          <button
            @click="isMobileMenuOpen = !isMobileMenuOpen"
            :aria-label="isMobileMenuOpen ? 'ปิดเมนู' : 'เปิดเมนู'"
            class="w-10 h-10 rounded-xl flex items-center justify-center text-slate-700 hover:bg-slate-100"
          >
            <svg v-if="!isMobileMenuOpen" class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
            <svg v-else class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <RouterLink to="/" class="font-display font-extrabold text-xl text-brand-900">
            Rent<span class="text-teal-600">All</span>
          </RouterLink>
        </div>

        <div class="flex items-center gap-2">
          <RouterLink v-if="isAuthenticated" to="/profile" class="flex items-center gap-2">
            <img :src="user.avatar" :alt="user.name" class="w-8 h-8 rounded-full border border-slate-200 object-cover" />
          </RouterLink>
          <RouterLink v-else to="/auth" class="px-3.5 py-1.5 rounded-lg bg-brand-900 text-white text-xs font-semibold">
            เข้าสู่ระบบ
          </RouterLink>
        </div>
      </div>
    </header>

    <!-- Mobile Drawer Menu -->
    <div v-if="isMobileMenuOpen" class="md:hidden fixed inset-0 top-14 z-40">
      <div class="absolute inset-0 bg-slate-900/40" @click="isMobileMenuOpen = false"></div>
      <div class="relative bg-white border-b border-slate-200 shadow-xl px-5 py-5 space-y-4 max-h-[82vh] overflow-y-auto">
        <div v-if="isAuthenticated" class="flex items-center gap-3 pb-3 border-b border-slate-100">
          <img :src="user.avatar" :alt="user.name" class="w-11 h-11 rounded-xl border border-slate-200 object-cover" />
          <div>
            <p class="text-sm font-bold text-slate-900">{{ user.name }}</p>
            <p class="text-xs font-semibold text-teal-700">{{ roleLabel }}</p>
          </div>
        </div>

        <div class="flex flex-col space-y-2 text-sm font-semibold text-slate-700">
          <RouterLink to="/" @click="isMobileMenuOpen = false" class="py-2">หน้าแรก</RouterLink>
          <RouterLink to="/search" @click="isMobileMenuOpen = false" class="py-2">ค้นหาสินค้าทั้งหมด</RouterLink>
          <RouterLink to="/contract" @click="isMobileMenuOpen = false" class="py-2">สัญญาเช่าของฉัน</RouterLink>
          <RouterLink v-if="isAuthenticated && user.role === 'user'" to="/verify" @click="isMobileMenuOpen = false" class="py-2 text-teal-700">ยืนยันตัวตนผู้เช่า (KYC)</RouterLink>
          <RouterLink v-if="isAuthenticated && user.role === 'user'" to="/lender/register" @click="isMobileMenuOpen = false" class="py-2 text-brand-700">สมัครเป็นผู้ให้เช่า</RouterLink>
          <RouterLink v-if="isAuthenticated && user.role === 'lender'" to="/lender/dashboard" @click="isMobileMenuOpen = false" class="py-2 text-teal-700">หลังบ้านร้านค้า (Lender)</RouterLink>
          <RouterLink v-if="isAuthenticated && user.role === 'admin'" to="/admin/dashboard" @click="isMobileMenuOpen = false" class="py-2 text-rose-700">หลังบ้านแอดมิน (Admin)</RouterLink>
          <RouterLink to="/policy" @click="isMobileMenuOpen = false" class="py-2">นโยบายเว็บไซต์</RouterLink>
          <RouterLink to="/help" @click="isMobileMenuOpen = false" class="py-2">ศูนย์ช่วยเหลือ</RouterLink>
          <RouterLink to="/about" @click="isMobileMenuOpen = false" class="py-2">เกี่ยวกับเรา</RouterLink>
          <button v-if="isAuthenticated" @click="handleLogout" class="text-left py-2 pt-3 border-t border-slate-100 text-rose-600">
            ออกจากระบบ
          </button>
        </div>
      </div>
    </div>

    <!-- Main View -->
    <main class="flex-grow pb-20 md:pb-0">
      <RouterView />
    </main>

    <!-- Global Footer -->
    <SiteFooter v-if="showFooter" />

    <!-- Mobile Bottom Navigation -->
    <nav class="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex justify-around items-center pt-1.5 pb-safe z-40">
      <RouterLink to="/" class="flex flex-col items-center justify-center min-w-[56px] py-1 text-slate-500 [&.router-link-exact-active]:text-teal-700">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
        <span class="text-[11px] font-semibold mt-0.5">หน้าแรก</span>
      </RouterLink>

      <RouterLink to="/search" class="flex flex-col items-center justify-center min-w-[56px] py-1 text-slate-500 [&.router-link-active]:text-teal-700">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <span class="text-[11px] font-semibold mt-0.5">ค้นหา</span>
      </RouterLink>

      <RouterLink to="/cart" class="flex flex-col items-center justify-center min-w-[56px] py-1 text-slate-500 [&.router-link-active]:text-teal-700 relative">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
        </svg>
        <span v-if="cartCount > 0" class="absolute top-0 right-2 bg-teal-600 text-white text-[9px] font-bold min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center">
          {{ cartCount }}
        </span>
        <span class="text-[11px] font-semibold mt-0.5">ตะกร้า</span>
      </RouterLink>

      <RouterLink to="/contract" class="flex flex-col items-center justify-center min-w-[56px] py-1 text-slate-500 [&.router-link-active]:text-teal-700">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <span class="text-[11px] font-semibold mt-0.5">สัญญา</span>
      </RouterLink>

      <RouterLink :to="isAuthenticated ? '/profile' : '/auth'" class="flex flex-col items-center justify-center min-w-[56px] py-1 text-slate-500 [&.router-link-active]:text-teal-700">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
        <span class="text-[11px] font-semibold mt-0.5">บัญชี</span>
      </RouterLink>
    </nav>
  </div>
</template>