<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useItems } from '@/composables/useItems'

const route = useRoute()
const router = useRouter()
const { items, fetchItems, isLoading } = useItems()

const searchQuery = ref(route.query.q || '')
const selectedCategory = ref(route.query.category || 'ทั้งหมด')
const priceMax = ref(10000)
const selectedLocation = ref('ทั้งหมด')
const minRating = ref(0)
const sortBy = ref('recommended')
const isMobileFilterOpen = ref(false)

const categories = [
  'ทั้งหมด',
  'รถยนต์/ยานพาหนะ',
  'อสังหาริมทรัพย์',
  'กล้องและเลนส์',
  'อุปกรณ์แคมป์ปิ้ง',
  'ชุดออกงาน',
  'เครื่องมือช่าง',
  'อุปกรณ์เกมมิ่ง',
]
const locations = ['ทั้งหมด', 'กทม.', 'เชียงใหม่', 'ชลบุรี', 'ภูเก็ต', 'ปทุมธานี']

onMounted(() => {
  fetchItems()
})

watch(
  () => route.query,
  (q) => {
    if (q.q !== undefined) searchQuery.value = q.q
    if (q.category) selectedCategory.value = q.category
  }
)

const filteredItems = computed(() => {
  if (!items.value) return []
  const q = String(searchQuery.value || '').toLowerCase().trim()

  const result = items.value.filter((item) => {
    const matchQuery =
      !q ||
      item.title.toLowerCase().includes(q) ||
      (item.description || '').toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
    const matchCategory = selectedCategory.value === 'ทั้งหมด' || item.category === selectedCategory.value
    const matchLocation = selectedLocation.value === 'ทั้งหมด' || (item.location || '').includes(selectedLocation.value)
    const matchPrice = item.price_daily <= priceMax.value
    const matchRating = (item.rating || 0) >= minRating.value
    return matchQuery && matchCategory && matchLocation && matchPrice && matchRating
  })

  if (sortBy.value === 'price_asc') result.sort((a, b) => a.price_daily - b.price_daily)
  else if (sortBy.value === 'price_desc') result.sort((a, b) => b.price_daily - a.price_daily)
  else if (sortBy.value === 'rating') result.sort((a, b) => (b.rating || 0) - (a.rating || 0))
  return result
})

const resetFilters = () => {
  searchQuery.value = ''
  selectedCategory.value = 'ทั้งหมด'
  priceMax.value = 10000
  selectedLocation.value = 'ทั้งหมด'
  minRating.value = 0
  sortBy.value = 'recommended'
  isMobileFilterOpen.value = false
  router.replace({ path: '/search' })
}
</script>

<template>
  <div class="bg-slate-50 min-h-screen pb-16">
    <!-- Search Bar Strip -->
    <div class="bg-white border-b border-slate-200">
      <div class="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-4 space-y-3">
        <div class="flex items-center gap-3">
          <div class="relative flex-1">
            <svg class="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              v-model="searchQuery"
              type="search"
              placeholder="ค้นหาชื่อสินค้า หมวดหมู่ หรือรายละเอียด..."
              class="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:bg-white focus:border-teal-600"
            />
          </div>

          <button
            @click="isMobileFilterOpen = true"
            class="lg:hidden btn-press px-4 py-2.5 rounded-xl bg-brand-900 text-white text-xs font-bold flex items-center gap-1.5"
          >
            ตัวกรอง
          </button>
        </div>

        <div class="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          <button
            v-for="cat in categories"
            :key="cat"
            @click="selectedCategory = cat"
            :class="[
              'btn-press px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap border transition',
              selectedCategory === cat
                ? 'bg-brand-900 text-white border-brand-900'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50',
            ]"
          >
            {{ cat }}
          </button>
        </div>
      </div>
    </div>

    <div class="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-7">
      <div class="flex flex-col lg:flex-row gap-7 items-start">
        <!-- Desktop Filter Sidebar -->
        <aside class="hidden lg:block w-68 flex-shrink-0 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-5 sticky top-36">
          <div class="flex items-center justify-between">
            <h2 class="font-display font-bold text-slate-900 text-base">ตัวกรองสินค้า</h2>
            <button @click="resetFilters" class="text-xs font-semibold text-teal-700 hover:underline">รีเซ็ต</button>
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-600 mb-1.5">จังหวัด / พื้นที่</label>
            <select v-model="selectedLocation" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 outline-none focus:border-teal-600">
              <option v-for="loc in locations" :key="loc" :value="loc">{{ loc }}</option>
            </select>
          </div>

          <div>
            <div class="flex justify-between text-xs font-bold mb-1.5">
              <span class="text-slate-600">งบสูงสุด / วัน</span>
              <span class="text-teal-700">฿{{ priceMax.toLocaleString() }}</span>
            </div>
            <input type="range" v-model.number="priceMax" min="300" max="10000" step="100" class="w-full accent-teal-600 cursor-pointer" />
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-600 mb-1.5">คะแนนรีวิวขั้นต่ำ</label>
            <div class="grid grid-cols-2 gap-2">
              <button
                v-for="r in [0, 4.0, 4.5, 4.8]"
                :key="r"
                @click="minRating = r"
                :class="[
                  'btn-press py-2 px-2.5 rounded-lg text-xs font-semibold border transition',
                  minRating === r ? 'bg-amber-50 text-amber-800 border-amber-300' : 'bg-slate-50 text-slate-600 border-slate-200',
                ]"
              >
                {{ r === 0 ? 'ทั้งหมด' : `★ ${r}+` }}
              </button>
            </div>
          </div>
        </aside>

        <!-- Listing Grid -->
        <div class="flex-1 w-full">
          <div class="flex flex-wrap items-center justify-between gap-3 mb-5">
            <p class="text-sm text-slate-600 font-medium">
              พบสินค้า <strong class="text-brand-900">{{ filteredItems.length }}</strong> รายการ
            </p>
            <div class="flex items-center gap-2">
              <label for="sort-select" class="text-xs text-slate-500">เรียงตาม:</label>
              <select id="sort-select" v-model="sortBy" class="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-teal-600">
                <option value="recommended">แนะนำ</option>
                <option value="price_asc">ราคาต่ำ → สูง</option>
                <option value="price_desc">ราคาสูง → ต่ำ</option>
                <option value="rating">คะแนนสูงสุด</option>
              </select>
            </div>
          </div>

          <div v-if="isLoading" class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            <div v-for="n in 6" :key="n" class="bg-white rounded-2xl border border-slate-200 h-72 animate-pulse"></div>
          </div>

          <div v-else-if="filteredItems.length > 0" class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            <article
              v-for="item in filteredItems"
              :key="item.id"
              @click="router.push(`/item/${item.id}`)"
              class="card-interactive group cursor-pointer bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md overflow-hidden flex flex-col"
            >
              <div class="aspect-[4/3] bg-slate-100 overflow-hidden relative">
                <img :src="item.images?.[0]" :alt="item.title" class="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300" loading="lazy" />
                <span class="absolute top-3 left-3 bg-white/95 px-2.5 py-1 rounded-lg text-[11px] font-bold text-brand-900 shadow-sm">
                  {{ item.category.split('/')[0] }}
                </span>
              </div>
              <div class="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <div class="flex justify-between text-xs mb-2">
                    <span class="font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md">★ {{ item.rating }}</span>
                    <span class="text-slate-500 truncate max-w-[140px]">{{ item.location }}</span>
                  </div>
                  <h3 class="font-display font-semibold text-slate-900 text-base line-clamp-2 mb-3 group-hover:text-teal-700 transition-colors">
                    {{ item.title }}
                  </h3>
                </div>
                <div class="pt-3 border-t border-slate-100 flex justify-between items-center">
                  <span class="text-xs text-slate-500 truncate max-w-[130px]">{{ item.lender?.first_name }}</span>
                  <div>
                    <span class="text-lg font-display font-bold text-brand-900">฿{{ item.price_daily.toLocaleString() }}</span>
                    <span class="text-xs text-slate-500">/วัน</span>
                  </div>
                </div>
              </div>
            </article>
          </div>

          <div v-else class="bg-white rounded-2xl border border-slate-200 py-16 px-6 text-center">
            <p class="text-slate-700 font-semibold mb-1">ไม่พบสินค้าที่ตรงกับเงื่อนไขการค้นหา</p>
            <p class="text-xs text-slate-500 mb-5">ลองปรับคำค้นหาหรือล้างตัวกรองเพื่อดูสินค้าทั้งหมด</p>
            <button @click="resetFilters" class="btn-press px-5 py-2.5 rounded-xl bg-brand-900 text-white text-xs font-bold">
              ล้างตัวกรองทั้งหมด
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Mobile Filter Modal -->
    <div v-if="isMobileFilterOpen" class="lg:hidden fixed inset-0 z-50 flex items-end">
      <div class="absolute inset-0 bg-slate-900/50" @click="isMobileFilterOpen = false"></div>
      <div class="relative w-full bg-white rounded-t-2xl p-6 space-y-5 z-10">
        <div class="flex justify-between items-center">
          <h3 class="font-display font-bold text-lg text-brand-900">ตัวกรองสินค้า</h3>
          <button @click="isMobileFilterOpen = false" class="text-slate-500 text-sm font-semibold">ปิด</button>
        </div>
        <div>
          <label class="block text-xs font-bold text-slate-600 mb-1.5">จังหวัด</label>
          <select v-model="selectedLocation" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm">
            <option v-for="loc in locations" :key="loc" :value="loc">{{ loc }}</option>
          </select>
        </div>
        <div>
          <div class="flex justify-between text-xs font-bold mb-1.5">
            <span>งบสูงสุด / วัน</span>
            <span class="text-teal-700">฿{{ priceMax.toLocaleString() }}</span>
          </div>
          <input type="range" v-model.number="priceMax" min="300" max="10000" step="100" class="w-full accent-teal-600" />
        </div>
        <div class="flex gap-3 pt-2">
          <button @click="resetFilters" class="flex-1 py-3 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700">รีเซ็ต</button>
          <button @click="isMobileFilterOpen = false" class="flex-1 py-3 rounded-xl bg-brand-900 text-white text-sm font-bold">ใช้ตัวกรอง</button>
        </div>
      </div>
    </div>
  </div>
</template>