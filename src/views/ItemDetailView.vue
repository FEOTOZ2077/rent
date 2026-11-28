<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { useItems } from '@/composables/useItems'
import { useCart } from '@/composables/useCart'
import { useToast } from '@/composables/useToast'

const route = useRoute()
const router = useRouter()
const { currentItem: item, fetchItemById, isLoading } = useItems()
const { addToCart } = useCart()
const toast = useToast()

const rentalMode = ref('daily')
const durationValue = ref(1)
const selectedImage = ref('')

watch(rentalMode, () => {
  durationValue.value = 1
})

const startDateObj = new Date()
startDateObj.setDate(startDateObj.getDate() + 1)
startDateObj.setHours(10, 0, 0, 0)

const formatDate = (date) =>
  date.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' }) +
  ' ' +
  date.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }) +
  ' น.'

const endDateObj = computed(() => {
  const d = new Date(startDateObj)
  if (rentalMode.value === 'hourly') d.setHours(d.getHours() + durationValue.value)
  else if (rentalMode.value === 'daily') d.setDate(d.getDate() + durationValue.value)
  else if (rentalMode.value === 'monthly') d.setMonth(d.getMonth() + durationValue.value)
  else if (rentalMode.value === 'yearly') d.setFullYear(d.getFullYear() + durationValue.value)
  return d
})

const startDisplay = computed(() => formatDate(startDateObj))
const endDisplay = computed(() => formatDate(endDateObj.value))

const pricing = computed(() => {
  if (!item.value) return { unit: 0, originalTotal: 0, discount: 0, net: 0, label: 'วัน' }
  let unitPrice = 0
  let originalUnit = 0
  let label = 'วัน'

  if (rentalMode.value === 'hourly') {
    unitPrice = item.value.price_hourly || Math.round(item.value.price_daily / 6)
    originalUnit = unitPrice
    label = 'ชม.'
  } else if (rentalMode.value === 'daily') {
    unitPrice = item.value.price_daily
    originalUnit = unitPrice
    label = 'วัน'
  } else if (rentalMode.value === 'monthly') {
    originalUnit = item.value.price_daily * 30
    unitPrice = Math.round(originalUnit * 0.9)
    label = 'เดือน'
  } else {
    originalUnit = item.value.price_daily * 365
    unitPrice = Math.round(originalUnit * 0.75)
    label = 'ปี'
  }

  const originalTotal = originalUnit * durationValue.value
  const net = unitPrice * durationValue.value
  return { unit: unitPrice, originalTotal, discount: originalTotal - net, net, label }
})

const platformFee = 150
const grandTotal = computed(() => pricing.value.net + platformFee)

onMounted(async () => {
  if (route.params.id) {
    await fetchItemById(route.params.id)
    if (item.value?.images?.length) selectedImage.value = item.value.images[0]
  }
})

const handleAddToCart = (goCheckout = false) => {
  if (!item.value) return
  const order = {
    orderId: 'RN-' + Math.floor(100000 + Math.random() * 900000),
    itemId: item.value.id,
    itemTitle: item.value.title,
    itemImage: selectedImage.value || item.value.images?.[0] || '',
    lenderName: item.value.lender?.first_name || 'ร้านค้า RentAll',
    mode: rentalMode.value,
    duration: durationValue.value,
    durationText: `${durationValue.value} ${pricing.value.label}`,
    startDateISO: startDateObj.toISOString(),
    endDateISO: endDateObj.value.toISOString(),
    pickupDate: startDisplay.value,
    returnDate: endDisplay.value,
    deposit: item.value.deposit || 1000,
    netPrice: grandTotal.value,
    totalPrice: grandTotal.value,
  }
  addToCart(order)
  toast.success('เพิ่มสินค้าลงตะกร้าเรียบร้อยแล้ว')
  if (goCheckout) router.push('/cart')
}
</script>

<template>
  <div class="bg-slate-50 min-h-screen py-8 px-4 sm:px-6 lg:px-10">
    <div class="max-w-[1240px] mx-auto">
      <div class="mb-5">
        <button @click="router.back()" class="text-sm font-semibold text-slate-600 hover:text-brand-900">
          ← ย้อนกลับ
        </button>
      </div>

      <div v-if="isLoading" class="bg-white rounded-2xl border border-slate-200 p-16 text-center text-slate-500">
        กำลังโหลดข้อมูลสินค้า...
      </div>

      <div v-else-if="!item" class="bg-white rounded-2xl border border-slate-200 p-16 text-center">
        <h1 class="text-xl font-bold text-slate-900 mb-2">ไม่พบสินค้าที่ต้องการ</h1>
        <RouterLink to="/search" class="text-sm font-bold text-teal-700 hover:underline">กลับไปหน้าค้นหาสินค้า</RouterLink>
      </div>

      <div v-else class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <!-- Left Gallery & Details -->
        <div class="lg:col-span-7 space-y-6">
          <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <div class="aspect-[4/3] bg-slate-100">
              <img :src="selectedImage || item.images?.[0]" :alt="item.title" class="w-full h-full object-cover" />
            </div>
            <div v-if="item.images && item.images.length > 1" class="flex gap-2.5 p-3 bg-slate-50 border-t border-slate-100">
              <button
                v-for="(img, idx) in item.images"
                :key="idx"
                @click="selectedImage = img"
                :class="[
                  'w-20 h-16 rounded-lg overflow-hidden border-2 transition',
                  selectedImage === img ? 'border-teal-600' : 'border-transparent opacity-75 hover:opacity-100',
                ]"
              >
                <img :src="img" :alt="`${item.title} ${idx + 1}`" class="w-full h-full object-cover" />
              </button>
            </div>
          </div>

          <div class="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm">
            <div class="flex flex-wrap items-center gap-2 text-xs">
              <span class="px-2.5 py-1 rounded-lg bg-teal-50 text-teal-800 font-bold border border-teal-200">{{ item.category }}</span>
              <span class="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 font-bold border border-amber-200">★ {{ item.rating }} ({{ item.review_count || 12 }} รีวิว)</span>
              <span class="text-slate-500 font-medium">พื้นที่: {{ item.location }}</span>
            </div>

            <h1 class="text-2xl sm:text-3xl font-display font-bold text-brand-900 leading-snug">
              {{ item.title }}
            </h1>

            <p class="text-sm sm:text-base text-slate-600 leading-relaxed">
              {{ item.description }}
            </p>

            <div class="pt-4 border-t border-slate-100">
              <h2 class="text-sm font-bold text-slate-900 mb-3">จุดเด่นและการรับประกันสินค้า</h2>
              <ul class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-slate-700">
                <li
                  v-for="(feat, i) in item.features || ['ตรวจสภาพก่อนส่งมอบทุกครั้ง', 'สัญญาเช่าดิจิทัลคุ้มครองทั้งสองฝ่าย']"
                  :key="i"
                  class="flex items-center gap-2 bg-slate-50 px-3.5 py-2.5 rounded-xl border border-slate-200/80"
                >
                  <svg class="w-4 h-4 text-teal-600 flex-shrink-0" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                  <span>{{ feat }}</span>
                </li>
              </ul>
            </div>

            <!-- Lender Info -->
            <div class="pt-4 border-t border-slate-100 flex items-center justify-between">
              <div class="flex items-center gap-3">
                <img :src="item.lender?.avatar_url" :alt="item.lender?.first_name" class="w-11 h-11 rounded-xl border border-slate-200 object-cover" />
                <div>
                  <p class="text-sm font-bold text-slate-900">{{ item.lender?.first_name }}</p>
                  <p class="text-xs text-slate-500">ปล่อยเช่าสำเร็จ {{ item.lender?.rental_count || 20 }}+ ครั้ง • ยืนยันตัวตนแล้ว</p>
                </div>
              </div>
              <span class="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">Verified Lender</span>
            </div>
          </div>
        </div>

        <!-- Right Booking Calculator -->
        <div class="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5 lg:sticky lg:top-32">
          <div class="flex items-baseline justify-between pb-4 border-b border-slate-100">
            <div>
              <span class="text-3xl font-display font-bold text-brand-900">฿{{ pricing.unit.toLocaleString() }}</span>
              <span class="text-sm text-slate-500"> / {{ pricing.label }}</span>
            </div>
            <span class="text-xs font-semibold text-slate-500">มัดจำ ฿{{ (item.deposit || 1000).toLocaleString() }} (คืนเมื่อส่งของ)</span>
          </div>

          <!-- Rental Mode Selector -->
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-2">รูปแบบระยะเวลาเช่า</label>
            <div class="grid grid-cols-4 gap-2">
              <button
                v-for="m in [
                  { id: 'hourly', label: 'รายชม.' },
                  { id: 'daily', label: 'รายวัน' },
                  { id: 'monthly', label: 'รายเดือน' },
                  { id: 'yearly', label: 'รายปี' },
                ]"
                :key="m.id"
                @click="rentalMode = m.id"
                :class="[
                  'btn-press py-2 rounded-xl text-xs font-bold border transition',
                  rentalMode === m.id ? 'bg-brand-900 text-white border-brand-900' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100',
                ]"
              >
                {{ m.label }}
              </button>
            </div>
          </div>

          <!-- Duration Stepper -->
          <div class="flex items-center justify-between bg-slate-50 p-3.5 rounded-xl border border-slate-200">
            <span class="text-sm font-semibold text-slate-700">จำนวน ({{ pricing.label }})</span>
            <div class="flex items-center gap-3">
              <button
                @click="durationValue = Math.max(1, durationValue - 1)"
                class="btn-press w-9 h-9 rounded-lg bg-white border border-slate-300 font-bold text-slate-700 hover:bg-slate-100"
              >−</button>
              <span class="w-8 text-center font-bold text-slate-900">{{ durationValue }}</span>
              <button
                @click="durationValue += 1"
                class="btn-press w-9 h-9 rounded-lg bg-white border border-slate-300 font-bold text-slate-700 hover:bg-slate-100"
              >+</button>
            </div>
          </div>

          <!-- Schedule Preview -->
          <div class="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-200">
            <div>
              <p class="text-slate-500 font-medium">วันรับสินค้า</p>
              <p class="font-bold text-slate-900 mt-0.5">{{ startDisplay }}</p>
            </div>
            <div>
              <p class="text-slate-500 font-medium">วันคืนสินค้า</p>
              <p class="font-bold text-slate-900 mt-0.5">{{ endDisplay }}</p>
            </div>
          </div>

          <!-- Price Breakdown -->
          <div class="space-y-2 text-sm pt-2 border-t border-slate-100">
            <div class="flex justify-between text-slate-600">
              <span>ค่าเช่า ({{ durationValue }} {{ pricing.label }})</span>
              <span>฿{{ pricing.originalTotal.toLocaleString() }}</span>
            </div>
            <div v-if="pricing.discount > 0" class="flex justify-between text-emerald-700 font-medium">
              <span>ส่วนลดเช่าระยะยาว</span>
              <span>-฿{{ pricing.discount.toLocaleString() }}</span>
            </div>
            <div class="flex justify-between text-slate-600">
              <span>ค่าธรรมเนียมแพลตฟอร์ม & สัญญาดิจิทัล</span>
              <span>฿{{ platformFee.toLocaleString() }}</span>
            </div>
            <div class="flex justify-between items-baseline pt-3 border-t border-slate-200 font-bold text-brand-900 text-base">
              <span>ยอดชำระสุทธิ</span>
              <span class="text-2xl font-display text-teal-700">฿{{ grandTotal.toLocaleString() }}</span>
            </div>
          </div>

          <div class="flex flex-col sm:flex-row gap-2.5 pt-1">
            <button
              @click="handleAddToCart(false)"
              class="btn-press flex-1 py-3.5 rounded-xl border border-brand-900 text-brand-900 hover:bg-brand-50 font-bold text-sm"
            >
              เพิ่มลงตะกร้า
            </button>
            <button
              @click="handleAddToCart(true)"
              class="btn-press flex-1 py-3.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm shadow-sm"
            >
              เช่าสินค้าทันที
            </button>
          </div>

          <p class="text-[11px] text-slate-500 text-center">
            การจองอยู่ภายใต้ <RouterLink to="/policy?tab=rental" class="text-teal-700 font-semibold underline">นโยบายการเช่าและการคืนสินค้า</RouterLink> ของ RentAll
          </p>
        </div>
      </div>
    </div>
  </div>
</template>