<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { useItems } from '@/composables/useItems'
import { useAuth } from '@/composables/useAuth'

const router = useRouter()
const { items, fetchItems, isLoading } = useItems()
const { isAuthenticated, user } = useAuth()

const searchQuery = ref('')
const activeCategory = ref('ทั้งหมด')

const categories = [
  { name: 'ทั้งหมด', label: 'ทั้งหมด' },
  { name: 'รถยนต์/ยานพาหนะ', label: 'ยานพาหนะ' },
  { name: 'อสังหาริมทรัพย์', label: 'ที่พัก/บ้าน' },
  { name: 'กล้องและเลนส์', label: 'กล้อง/เลนส์' },
  { name: 'อุปกรณ์แคมป์ปิ้ง', label: 'แคมป์ปิ้ง' },
  { name: 'ชุดออกงาน', label: 'ชุดออกงาน' },
  { name: 'เครื่องมือช่าง', label: 'เครื่องมือช่าง' },
  { name: 'อุปกรณ์เกมมิ่ง', label: 'เกมมิ่ง' },
]

onMounted(() => {
  fetchItems()
})

const handleSearch = () => {
  const q = searchQuery.value.trim()
  router.push(q ? { path: '/search', query: { q } } : { path: '/search' })
}

const filteredItems = computed(() => {
  if (!items.value) return []
  if (activeCategory.value === 'ทั้งหมด') return items.value.slice(0, 8)
  return items.value.filter((item) => item.category === activeCategory.value)
})
</script>

<template>
  <div class="w-full bg-slate-50">
    <!-- Hero Section -->
    <section class="relative bg-brand-950 text-white overflow-hidden">
      <img
        src="https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=1800"
        alt="RentAll แพลตฟอร์มเช่ายืมสินค้าทุกประเภท"
        class="absolute inset-0 w-full h-full object-cover opacity-25"
      />
      <div class="absolute inset-0 bg-gradient-to-b from-brand-950/85 via-brand-900/80 to-brand-950/95"></div>

      <div class="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-16 md:py-24">
        <div class="max-w-3xl">
          <span class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-teal-200 mb-5">
            <span class="w-2 h-2 rounded-full bg-teal-400"></span>
            แพลตฟอร์มเช่ายืมสินค้าทุกประเภท • ยืนยันตัวตนปลอดภัย
          </span>
          <h1 class="text-3xl sm:text-5xl font-display font-bold leading-tight tracking-tight mb-4">
            เช่ายืมสินค้าทุกประเภท<br />
            ใช้งานง่าย ปลอดภัย พร้อมสัญญาเช่าดิจิทัล
          </h1>
          <p class="text-slate-300 text-sm sm:text-base max-w-2xl leading-relaxed mb-8">
            ตั้งแต่กล้องถ่ายภาพ รถยนต์ อุปกรณ์แคมป์ปิ้ง เครื่องมือช่าง ไปจนถึงที่พัก ผู้ใช้งานทั่วไปสามารถสมัครและยืนยันตัวตนเพื่อเช่าสินค้าได้ด้วยตนเอง
          </p>

          <!-- Hero Search Bar -->
          <form @submit.prevent="handleSearch" class="flex flex-col sm:flex-row gap-2.5 max-w-2xl bg-white p-2 rounded-2xl shadow-xl">
            <div class="flex-1 flex items-center px-3">
              <svg class="w-5 h-5 text-slate-400 mr-2.5 flex-shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                v-model="searchQuery"
                type="search"
                aria-label="ค้นหาสินค้าที่ต้องการเช่า"
                placeholder="ค้นหากล้อง Sony, Tesla, เต็นท์, สว่าน, PS5..."
                class="w-full py-2.5 text-sm sm:text-base text-slate-800 outline-none bg-transparent"
              />
            </div>
            <button
              type="submit"
              class="btn-press px-7 py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm sm:text-base whitespace-nowrap"
            >
              ค้นหาสินค้า
            </button>
          </form>

          <!-- Quick Trust Metrics -->
          <div class="flex flex-wrap gap-6 mt-8 text-xs sm:text-sm text-slate-300">
            <div class="flex items-center gap-2">
              <svg class="w-4 h-4 text-teal-400" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" /></svg>
              <span>ยืนยันตัวตนผู้เช่าและร้านค้า (KYC)</span>
            </div>
            <div class="flex items-center gap-2">
              <svg class="w-4 h-4 text-teal-400" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" /></svg>
              <span>สัญญาเช่าดิจิทัลตรวจสอบได้</span>
            </div>
            <div class="flex items-center gap-2">
              <svg class="w-4 h-4 text-teal-400" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" /></svg>
              <span>เช่ารายชั่วโมง รายวัน รายเดือน</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Main Container -->
    <div class="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-12 space-y-16">
      <!-- Categories & Featured Items -->
      <section>
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <h2 class="text-2xl md:text-3xl font-display font-bold text-brand-900">
              {{ activeCategory === 'ทั้งหมด' ? 'สินค้าแนะนำพร้อมให้เช่า' : `หมวดหมู่: ${activeCategory}` }}
            </h2>
            <p class="text-sm text-slate-500 mt-1">เลือกชมสินค้าตามหมวดหมู่และตรวจสอบราคาเช่าได้ทันที</p>
          </div>
          <RouterLink
            :to="activeCategory === 'ทั้งหมด' ? '/search' : { path: '/search', query: { category: activeCategory } }"
            class="btn-press inline-flex items-center gap-1.5 text-sm font-bold text-teal-700 hover:text-teal-800"
          >
            ดูสินค้าทั้งหมด →
          </RouterLink>
        </div>

        <!-- Category Filter Chips -->
        <div class="flex gap-2 overflow-x-auto pb-3 mb-6 scrollbar-hide">
          <button
            v-for="cat in categories"
            :key="cat.name"
            @click="activeCategory = cat.name"
            :class="[
              'btn-press px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap border transition',
              activeCategory === cat.name
                ? 'bg-brand-900 text-white border-brand-900 shadow-sm'
                : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300',
            ]"
          >
            {{ cat.label }}
          </button>
        </div>

        <!-- Loading -->
        <div v-if="isLoading" class="grid grid-cols-2 lg:grid-cols-4 gap-5">
          <div v-for="n in 4" :key="n" class="bg-white rounded-2xl border border-slate-200 h-72 animate-pulse"></div>
        </div>

        <!-- Item Grid -->
        <div v-else-if="filteredItems.length > 0" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <article
            v-for="item in filteredItems"
            :key="item.id"
            @click="router.push(`/item/${item.id}`)"
            class="card-interactive group cursor-pointer bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md overflow-hidden flex flex-col"
          >
            <div class="aspect-[4/3] bg-slate-100 overflow-hidden relative">
              <img
                :src="item.images?.[0]"
                :alt="item.title"
                class="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                loading="lazy"
              />
              <span class="absolute top-3 left-3 bg-white/95 backdrop-blur px-2.5 py-1 rounded-lg text-[11px] font-bold text-brand-900 shadow-sm">
                {{ item.category.split('/')[0] }}
              </span>
            </div>

            <div class="p-4 flex-1 flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between text-xs mb-2">
                  <span class="inline-flex items-center gap-1 font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md">
                    ★ {{ item.rating }}
                  </span>
                  <span class="text-slate-500 truncate max-w-[140px]">{{ item.location }}</span>
                </div>
                <h3 class="font-display font-semibold text-slate-900 text-base leading-snug line-clamp-2 mb-3 group-hover:text-teal-700 transition-colors">
                  {{ item.title }}
                </h3>
              </div>

              <div class="pt-3 border-t border-slate-100 flex items-center justify-between">
                <div class="flex items-center gap-2 min-w-0">
                  <img :src="item.lender?.avatar_url" :alt="item.lender?.first_name" class="w-6 h-6 rounded-full object-cover border border-slate-200" />
                  <span class="text-xs text-slate-500 truncate">{{ item.lender?.first_name }}</span>
                </div>
                <div class="text-right flex-shrink-0">
                  <span class="text-lg font-display font-bold text-brand-900">฿{{ item.price_daily.toLocaleString() }}</span>
                  <span class="text-xs text-slate-500">/วัน</span>
                </div>
              </div>
            </div>
          </article>
        </div>

        <div v-else class="bg-white rounded-2xl border border-slate-200 py-14 text-center">
          <p class="text-slate-500 text-sm mb-3">ยังไม่มีสินค้าในหมวดหมู่นี้</p>
          <button @click="activeCategory = 'ทั้งหมด'" class="btn-press px-4 py-2 rounded-xl bg-brand-900 text-white text-xs font-semibold">
            ดูสินค้าทั้งหมด
          </button>
        </div>
      </section>

      <!-- Clear Role Portals CTA -->
      <section class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div class="bg-white rounded-2xl border border-slate-200 p-7 flex flex-col justify-between">
          <div>
            <span class="inline-block text-xs font-bold text-teal-700 bg-teal-50 px-3 py-1 rounded-full mb-3">สำหรับผู้ใช้งานทั่วไป</span>
            <h2 class="text-xl md:text-2xl font-display font-bold text-brand-900 mb-2">สมัครและยืนยันตัวตนผู้เช่าด้วยตนเอง</h2>
            <p class="text-sm text-slate-600 leading-relaxed mb-6">
              ยืนยันข้อมูลบัตรประชาชนและที่อยู่เพียงครั้งเดียว เพื่อเปิดสิทธิ์เช่าสินค้าทุกประเภทอย่างรวดเร็วและปลอดภัย
            </p>
          </div>
          <div>
            <RouterLink
              :to="isAuthenticated ? '/verify' : '/auth'"
              class="btn-press inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-900 hover:bg-brand-800 text-white text-sm font-semibold"
            >
              {{ isAuthenticated && user.kycStatus === 'verified' ? 'ดูสถานะยืนยันตัวตน' : 'เริ่มยืนยันตัวตนผู้เช่า →' }}
            </RouterLink>
          </div>
        </div>

        <div class="bg-brand-900 text-white rounded-2xl p-7 flex flex-col justify-between">
          <div>
            <span class="inline-block text-xs font-bold text-teal-200 bg-white/10 px-3 py-1 rounded-full mb-3">สำหรับเจ้าของสินค้า / ร้านค้า</span>
            <h2 class="text-xl md:text-2xl font-display font-bold mb-2">เปลี่ยนของที่ไม่ได้ใช้ให้เป็นรายได้</h2>
            <p class="text-sm text-slate-300 leading-relaxed mb-6">
              สมัครเป็นผู้ให้เช่า พร้อมระบบหลังบ้านร้านค้าสำหรับเพิ่มสินค้า ตั้งราคา และจัดการออเดอร์เช่าได้อย่างครบถ้วน
            </p>
          </div>
          <div>
            <RouterLink
              :to="isAuthenticated && user.role === 'lender' ? '/lender/dashboard' : '/lender/register'"
              class="btn-press inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-sm font-semibold"
            >
              {{ isAuthenticated && user.role === 'lender' ? 'เข้าหลังบ้านร้านค้า →' : 'สมัครเป็นผู้ให้เช่า →' }}
            </RouterLink>
          </div>
        </div>
      </section>

      <!-- 3-Step Guide -->
      <section class="bg-white rounded-2xl border border-slate-200 p-7 md:p-10">
        <div class="mb-8">
          <h2 class="text-2xl font-display font-bold text-brand-900">ขั้นตอนการเช่ายืมบน RentAll</h2>
          <p class="text-sm text-slate-500 mt-1">โปร่งใส ตรวจสอบได้ทุกขั้นตอนตั้งแต่จองจนถึงคืนสินค้า</p>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div class="p-5 rounded-xl bg-slate-50 border border-slate-200">
            <span class="w-9 h-9 rounded-lg bg-brand-900 text-white font-display font-bold flex items-center justify-center mb-3">1</span>
            <h3 class="font-bold text-slate-900 mb-1">สมัครและยืนยันตัวตน</h3>
            <p class="text-sm text-slate-600">สร้างบัญชีและยืนยันข้อมูลผู้เช่าตามนโยบายความปลอดภัยของแพลตฟอร์ม</p>
          </div>
          <div class="p-5 rounded-xl bg-slate-50 border border-slate-200">
            <span class="w-9 h-9 rounded-lg bg-teal-600 text-white font-display font-bold flex items-center justify-center mb-3">2</span>
            <h3 class="font-bold text-slate-900 mb-1">เลือกสินค้าและระยะเวลา</h3>
            <p class="text-sm text-slate-600">คำนวณราคาอัตโนมัติทั้งรายชั่วโมง รายวัน รายเดือน และชำระเงินผ่านระบบกลาง</p>
          </div>
          <div class="p-5 rounded-xl bg-slate-50 border border-slate-200">
            <span class="w-9 h-9 rounded-lg bg-brand-900 text-white font-display font-bold flex items-center justify-center mb-3">3</span>
            <h3 class="font-bold text-slate-900 mb-1">รับสินค้าและติดตามสัญญา</h3>
            <p class="text-sm text-slate-600">ดูสัญญาเช่าดิจิทัล แชทนัดรับของกับร้านค้า และรีวิวหลังคืนสินค้าเรียบร้อย</p>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>