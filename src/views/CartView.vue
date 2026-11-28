<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { useAuth } from '@/composables/useAuth'
import { useCart } from '@/composables/useCart'
import { useBookings } from '@/composables/useBookings'
import { useToast } from '@/composables/useToast'

const router = useRouter()
const { isAuthenticated, user, updateProfile } = useAuth()
const { cartItems, removeFromCart, removeMany } = useCart()
const { createBooking } = useBookings()
const toast = useToast()

const selectedOrderIds = ref([])
const isCheckoutStep = ref(false)
const paymentMethod = ref('promptpay')
const isProcessing = ref(false)

const deliveryForm = ref({
  name: '',
  phone: '',
  address: '',
  note: '',
})

onMounted(() => {
  selectedOrderIds.value = cartItems.value.map((i) => i.orderId)
  if (isAuthenticated.value) {
    deliveryForm.value.name = user.name || ''
    deliveryForm.value.phone = user.phone || ''
    deliveryForm.value.address = user.address || ''
  }
})

const isAllSelected = computed({
  get: () => cartItems.value.length > 0 && selectedOrderIds.value.length === cartItems.value.length,
  set: (val) => {
    selectedOrderIds.value = val ? cartItems.value.map((i) => i.orderId) : []
  },
})

const selectedItems = computed(() =>
  cartItems.value.filter((i) => selectedOrderIds.value.includes(i.orderId))
)
const subTotal = computed(() => selectedItems.value.reduce((s, i) => s + (i.totalPrice - 150), 0))
const platformFeeTotal = computed(() => selectedItems.value.length * 150)
const grandTotal = computed(() => subTotal.value + platformFeeTotal.value)

const handleRemove = (orderId) => {
  removeFromCart(orderId)
  selectedOrderIds.value = selectedOrderIds.value.filter((id) => id !== orderId)
  if (cartItems.value.length === 0) isCheckoutStep.value = false
  toast.info('ลบรายการออกจากตะกร้าแล้ว')
}

const proceedToCheckout = () => {
  if (selectedItems.value.length === 0) {
    toast.warning('กรุณาเลือกสินค้าอย่างน้อย 1 รายการ')
    return
  }
  if (!isAuthenticated.value) {
    toast.warning('กรุณาเข้าสู่ระบบก่อนดำเนินการชำระเงิน')
    router.push({ path: '/auth', query: { redirect: '/cart' } })
    return
  }
  deliveryForm.value.name = deliveryForm.value.name || user.name
  deliveryForm.value.phone = deliveryForm.value.phone || user.phone
  deliveryForm.value.address = deliveryForm.value.address || user.address
  isCheckoutStep.value = true
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const handlePayNow = async () => {
  if (!deliveryForm.value.name || !deliveryForm.value.phone || !deliveryForm.value.address) {
    toast.error('กรุณากรอกชื่อ เบอร์โทรศัพท์ และที่อยู่รับ-ส่งสินค้าให้ครบถ้วน')
    return
  }

  isProcessing.value = true
  try {
    const parts = deliveryForm.value.name.trim().split(' ')
    await updateProfile({
      firstName: parts[0] || user.firstName,
      lastName: parts.slice(1).join(' ') || user.lastName,
      phone: deliveryForm.value.phone,
      address: deliveryForm.value.address,
    })

    await createBooking(user.id, selectedItems.value, {
      paymentMethod: paymentMethod.value,
      address: deliveryForm.value.address,
      note: deliveryForm.value.note,
    })

    removeMany(selectedOrderIds.value)
    selectedOrderIds.value = cartItems.value.map((i) => i.orderId)
    isCheckoutStep.value = false
    toast.success('ชำระเงินและออกสัญญาเช่าดิจิทัลเรียบร้อยแล้ว!')
    router.push('/contract')
  } catch (err) {
    toast.error(err.message)
  } finally {
    isProcessing.value = false
  }
}
</script>

<template>
  <div class="bg-slate-50 min-h-screen py-8 px-4 sm:px-6 lg:px-10">
    <div class="max-w-[1160px] mx-auto">
      <div class="flex items-center justify-between mb-6">
        <div class="flex items-center gap-3">
          <button v-if="isCheckoutStep" @click="isCheckoutStep = false" class="btn-press p-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-100">
            ←
          </button>
          <div>
            <h1 class="text-2xl sm:text-3xl font-display font-bold text-brand-900">
              {{ isCheckoutStep ? 'ยืนยันที่อยู่และชำระเงิน' : 'ตะกร้าสินค้าเช่า' }}
            </h1>
            <p class="text-xs text-slate-500 mt-0.5">ทั้งหมด {{ cartItems.length }} รายการ</p>
          </div>
        </div>
        <div class="hidden sm:flex items-center gap-3 text-xs font-bold">
          <span :class="!isCheckoutStep ? 'text-teal-700' : 'text-emerald-700'">1. ตะกร้า</span>
          <span class="text-slate-300">→</span>
          <span :class="isCheckoutStep ? 'text-teal-700' : 'text-slate-400'">2. ชำระเงิน & ออกสัญญา</span>
        </div>
      </div>

      <!-- KYC Notice if user not yet verified -->
      <div
        v-if="isAuthenticated && user.role === 'user' && user.kycStatus !== 'verified'"
        class="mb-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      >
        <div class="text-xs sm:text-sm text-amber-900">
          <strong>แนะนำให้ยืนยันตัวตนผู้เช่า (KYC):</strong> เพื่อความรวดเร็วในการอนุมัติรับสินค้าจากร้านค้า
        </div>
        <RouterLink to="/verify" class="btn-press px-4 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold whitespace-nowrap text-center">
          ยืนยันตัวตนตอนนี้
        </RouterLink>
      </div>

      <!-- Empty Cart -->
      <div v-if="cartItems.length === 0" class="bg-white rounded-2xl border border-slate-200 py-16 px-6 text-center max-w-xl mx-auto">
        <h2 class="text-xl font-display font-bold text-slate-900 mb-2">ตะกร้าของคุณยังว่างอยู่</h2>
        <p class="text-sm text-slate-500 mb-6">เลือกสินค้าที่ต้องการเช่าจากหมวดหมู่ต่างๆ เพื่อเริ่มสร้างสัญญาเช่า</p>
        <RouterLink to="/search" class="btn-press inline-block px-6 py-3 rounded-xl bg-brand-900 text-white text-sm font-bold">
          ค้นหาสินค้าเช่ายืม
        </RouterLink>
      </div>

      <!-- Step 1: Cart List -->
      <div v-else-if="!isCheckoutStep" class="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div class="lg:col-span-2 space-y-4">
          <div class="bg-white p-4 rounded-2xl border border-slate-200 flex items-center justify-between">
            <label class="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" v-model="isAllSelected" class="w-4 h-4 accent-teal-600" />
              <span class="text-sm font-bold text-slate-800">เลือกทั้งหมด ({{ cartItems.length }} รายการ)</span>
            </label>
          </div>

          <div
            v-for="item in cartItems"
            :key="item.orderId"
            class="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm flex gap-4 items-start"
          >
            <input type="checkbox" :value="item.orderId" v-model="selectedOrderIds" class="w-4 h-4 mt-1.5 accent-teal-600 flex-shrink-0" />
            <img :src="item.itemImage" :alt="item.itemTitle" class="w-20 h-20 sm:w-28 sm:h-24 rounded-xl object-cover border border-slate-100 flex-shrink-0" />
            <div class="flex-1 min-w-0">
              <div class="flex items-start justify-between gap-2">
                <span class="text-[11px] font-mono font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded">{{ item.orderId }}</span>
                <button @click="handleRemove(item.orderId)" class="text-xs font-semibold text-rose-600 hover:underline">ลบ</button>
              </div>
              <h3 class="font-display font-semibold text-slate-900 text-base mt-1 line-clamp-1">{{ item.itemTitle }}</h3>
              <p class="text-xs text-slate-500 mt-1">ระยะเวลา: {{ item.durationText }} • รับของ: {{ item.pickupDate }}</p>
              <div class="mt-3 flex items-baseline justify-between">
                <span class="text-xs text-slate-500">ร้าน: {{ item.lenderName }}</span>
                <span class="text-lg font-display font-bold text-brand-900">฿{{ item.totalPrice.toLocaleString() }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Order Summary -->
        <aside class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4 sticky top-32">
          <h2 class="font-display font-bold text-lg text-brand-900">สรุปยอดเช่า</h2>
          <div class="space-y-2 text-sm text-slate-600">
            <div class="flex justify-between">
              <span>ค่าเช่าสินค้า ({{ selectedItems.length }} รายการ)</span>
              <span>฿{{ subTotal.toLocaleString() }}</span>
            </div>
            <div class="flex justify-between">
              <span>ค่าธรรมเนียมแพลตฟอร์ม</span>
              <span>฿{{ platformFeeTotal.toLocaleString() }}</span>
            </div>
            <div class="flex justify-between pt-3 border-t border-slate-200 font-bold text-brand-900 text-base">
              <span>ยอดรวมทั้งหมด</span>
              <span class="text-2xl font-display text-teal-700">฿{{ grandTotal.toLocaleString() }}</span>
            </div>
          </div>
          <button
            @click="proceedToCheckout"
            class="btn-press w-full py-3.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm"
          >
            ดำเนินการชำระเงิน ({{ selectedItems.length }})
          </button>
        </aside>
      </div>

      <!-- Step 2: Checkout -->
      <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div class="lg:col-span-2 space-y-5">
          <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h2 class="font-display font-bold text-lg text-brand-900">ข้อมูลผู้เช่าและสถานที่รับ-ส่งสินค้า</h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">ชื่อ-นามสกุลผู้รับ *</label>
                <input v-model="deliveryForm.name" type="text" required class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:bg-white focus:border-teal-600" />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">เบอร์โทรศัพท์ *</label>
                <input v-model="deliveryForm.phone" type="tel" required class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:bg-white focus:border-teal-600" />
              </div>
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">ที่อยู่จัดส่ง / จุดนัดรับ *</label>
              <textarea v-model="deliveryForm.address" rows="3" required class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:bg-white focus:border-teal-600 resize-none"></textarea>
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">หมายเหตุถึงผู้ให้เช่า (ถ้ามี)</label>
              <input v-model="deliveryForm.note" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:bg-white focus:border-teal-600" placeholder="เช่น นัดรับเวลา 10:00 น." />
            </div>
          </div>

          <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h2 class="font-display font-bold text-lg text-brand-900">ช่องทางการชำระเงิน (Escrow ปลอดภัย)</h2>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label
                v-for="pm in [
                  { id: 'promptpay', label: 'พร้อมเพย์ (QR PromptPay)' },
                  { id: 'card', label: 'บัตรเครดิต / เดบิต' },
                  { id: 'transfer', label: 'โอนผ่านบัญชีธนาคาร' },
                ]"
                :key="pm.id"
                :class="[
                  'cursor-pointer p-3.5 rounded-xl border text-xs sm:text-sm font-semibold flex items-center gap-2.5 transition',
                  paymentMethod === pm.id ? 'border-teal-600 bg-teal-50/50 text-teal-900' : 'border-slate-200 bg-slate-50 text-slate-700',
                ]"
              >
                <input type="radio" v-model="paymentMethod" :value="pm.id" class="accent-teal-600" />
                <span>{{ pm.label }}</span>
              </label>
            </div>
          </div>
        </div>

        <aside class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4 sticky top-32">
          <h2 class="font-display font-bold text-lg text-brand-900">สรุปรายการสั่งเช่า</h2>
          <ul class="divide-y divide-slate-100 text-xs">
            <li v-for="i in selectedItems" :key="i.orderId" class="py-2.5 flex justify-between gap-2">
              <span class="text-slate-700 line-clamp-1">{{ i.itemTitle }} ({{ i.durationText }})</span>
              <span class="font-bold text-slate-900 flex-shrink-0">฿{{ i.totalPrice.toLocaleString() }}</span>
            </li>
          </ul>
          <div class="pt-3 border-t border-slate-200 flex justify-between items-baseline font-bold text-brand-900">
            <span>ยอดชำระสุทธิ</span>
            <span class="text-2xl font-display text-teal-700">฿{{ grandTotal.toLocaleString() }}</span>
          </div>
          <button
            @click="handlePayNow"
            :disabled="isProcessing"
            class="btn-press w-full py-3.5 rounded-xl bg-brand-900 hover:bg-brand-800 text-white font-bold text-sm disabled:opacity-60"
          >
            {{ isProcessing ? 'กำลังสร้างสัญญาเช่า...' : 'ยืนยันชำระเงินและออกสัญญา' }}
          </button>
        </aside>
      </div>
    </div>
  </div>
</template>