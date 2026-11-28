<script setup>
import { ref, computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { useAuth } from '@/composables/useAuth'
import { useBookings } from '@/composables/useBookings'
import { useToast } from '@/composables/useToast'

const { user } = useAuth()
const { bookings: contracts, fetchUserBookings, submitReview, isLoading } = useBookings()
const toast = useToast()

const activeTab = ref('active')

onMounted(async () => {
  if (user.id) await fetchUserBookings(user.id)
})

const filteredContracts = computed(() =>
  contracts.value.filter((c) => {
    if (activeTab.value === 'active') return c.status === 'active'
    if (activeTab.value === 'completed') return c.status === 'completed'
    return c.status === 'cancelled'
  })
)

const formatDate = (iso) => {
  if (!iso) return '-'
  const d = new Date(iso)
  return d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' })
}

// Digital Contract Modal
const viewingContract = ref(null)
const printContract = () => window.print()

// Chat Modal
const showChatModal = ref(false)
const currentChatLender = ref(null)
const newMessage = ref('')
const chatMessages = ref([])

const openChat = (contract) => {
  currentChatLender.value = {
    orderId: contract.order_id,
    lender: contract.item?.lender?.first_name || 'ผู้ให้เช่า',
    avatar: contract.item?.lender?.avatar_url,
  }
  chatMessages.value = [
    {
      text: `สวัสดีครับ ร้าน ${currentChatLender.value.lender} ยินดีให้บริการครับ สอบถามจุดนัดรับของได้เลย`,
      isMe: false,
      time: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }) + ' น.',
    },
  ]
  showChatModal.value = true
}

const sendMessage = () => {
  if (!newMessage.value.trim()) return
  chatMessages.value.push({
    text: newMessage.value.trim(),
    isMe: true,
    time: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }) + ' น.',
  })
  newMessage.value = ''
  setTimeout(() => {
    chatMessages.value.push({
      text: 'รับทราบครับ ทีมงานจะเตรียมสินค้าและตรวจสอบสภาพให้พร้อมตามเวลานัดครับ',
      isMe: false,
      time: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }) + ' น.',
    })
  }, 800)
}

// Review Modal
const showReviewModal = ref(false)
const selectedContract = ref(null)
const reviewForm = ref({ rating: 5, comment: '' })

const openReviewModal = (contract) => {
  selectedContract.value = contract
  reviewForm.value = { rating: 5, comment: '' }
  showReviewModal.value = true
}

const handleReviewSubmit = async () => {
  if (!selectedContract.value) return
  await submitReview(selectedContract.value.id, reviewForm.value)
  await fetchUserBookings(user.id)
  showReviewModal.value = false
  toast.success('ส่งรีวิวเรียบร้อยแล้ว ขอบคุณสำหรับความคิดเห็นครับ')
}
</script>

<template>
  <div class="bg-slate-50 min-h-screen py-8 px-4 sm:px-6 lg:px-10">
    <div class="max-w-5xl mx-auto">
      <div class="mb-6">
        <h1 class="text-2xl sm:text-3xl font-display font-bold text-brand-900">รายการและสัญญาเช่าของฉัน</h1>
        <p class="text-sm text-slate-500 mt-1">ติดตามสถานะการเช่า เปิดดูสัญญาเช่าดิจิทัล และแชทกับผู้ให้เช่า</p>
      </div>

      <!-- Tabs -->
      <div class="flex gap-2 mb-6">
        <button
          v-for="tab in [
            { id: 'active', label: 'กำลังเช่าอยู่' },
            { id: 'completed', label: 'คืนสินค้าแล้ว' },
            { id: 'cancelled', label: 'ยกเลิก' },
          ]"
          :key="tab.id"
          @click="activeTab = tab.id"
          :class="[
            'btn-press px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border transition',
            activeTab === tab.id ? 'bg-brand-900 text-white border-brand-900' : 'bg-white text-slate-700 border-slate-200',
          ]"
        >
          {{ tab.label }}
        </button>
      </div>

      <div v-if="isLoading" class="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
        กำลังโหลดรายการสัญญา...
      </div>

      <div v-else-if="filteredContracts.length === 0" class="bg-white rounded-2xl border border-slate-200 p-14 text-center">
        <p class="text-slate-600 font-semibold mb-2">ยังไม่มีรายการสัญญาเช่าในหมวดนี้</p>
        <RouterLink to="/search" class="text-sm font-bold text-teal-700 hover:underline">ค้นหาสินค้าเพื่อเริ่มเช่า →</RouterLink>
      </div>

      <div v-else class="space-y-4">
        <article
          v-for="c in filteredContracts"
          :key="c.id"
          class="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col md:flex-row gap-5 items-start md:items-center justify-between"
        >
          <div class="flex gap-4 items-start">
            <img :src="c.item?.images?.[0]" :alt="c.item?.title" class="w-24 h-20 rounded-xl object-cover border border-slate-100 flex-shrink-0" />
            <div>
              <div class="flex flex-wrap items-center gap-2 mb-1">
                <span class="font-mono text-xs font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded">{{ c.order_id }}</span>
                <span
                  :class="[
                    'text-[11px] font-bold px-2.5 py-0.5 rounded-full',
                    c.status === 'active'
                      ? 'bg-amber-100 text-amber-800'
                      : c.status === 'completed'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-100 text-slate-600',
                  ]"
                >
                  {{ c.status === 'active' ? 'กำลังใช้งาน' : c.status === 'completed' ? 'เสร็จสิ้น' : 'ยกเลิก' }}
                </span>
              </div>
              <h2 class="font-display font-bold text-slate-900 text-base">{{ c.item?.title }}</h2>
              <p class="text-xs text-slate-500 mt-1">
                รับสินค้า: {{ formatDate(c.start_date) }} — คืนสินค้า: {{ formatDate(c.end_date) }}
              </p>
              <p class="text-sm font-bold text-brand-900 mt-1.5">ยอดรวม ฿{{ Number(c.net_price).toLocaleString() }}</p>
            </div>
          </div>

          <div class="flex flex-wrap gap-2 w-full md:w-auto">
            <button @click="viewingContract = c" class="btn-press px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold">
              ดูสัญญาดิจิทัล
            </button>
            <button @click="openChat(c)" class="btn-press px-3.5 py-2 rounded-xl bg-brand-900 hover:bg-brand-800 text-white text-xs font-bold">
              แชทกับร้านค้า
            </button>
            <button
              v-if="c.status === 'completed' && !c.is_reviewed"
              @click="openReviewModal(c)"
              class="btn-press px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold"
            >
              ให้คะแนนรีวิว
            </button>
            <span v-else-if="c.is_reviewed" class="px-3 py-2 text-xs font-bold text-emerald-700 bg-emerald-50 rounded-xl">
              รีวิวแล้ว (★ {{ c.review_rating || 5 }})
            </span>
          </div>
        </article>
      </div>
    </div>

    <!-- Digital Contract Modal -->
    <div v-if="viewingContract" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-slate-900/50" @click="viewingContract = null"></div>
      <div class="relative bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl z-10 space-y-4">
        <div class="flex justify-between items-start border-b border-slate-100 pb-3">
          <div>
            <p class="text-xs font-bold text-teal-700 uppercase">RentAll Digital Rental Contract</p>
            <h3 class="font-display font-bold text-xl text-brand-900">เลขที่สัญญา {{ viewingContract.order_id }}</h3>
          </div>
          <button @click="viewingContract = null" class="text-slate-400 hover:text-slate-700 font-bold">✕</button>
        </div>
        <div class="text-sm space-y-2 text-slate-700">
          <p><strong>สินค้า:</strong> {{ viewingContract.item?.title }}</p>
          <p><strong>ผู้ให้เช่า:</strong> {{ viewingContract.item?.lender?.first_name }}</p>
          <p><strong>ผู้เช่า:</strong> {{ user.name }} ({{ user.email }})</p>
          <p><strong>ระยะเวลาเช่า:</strong> {{ formatDate(viewingContract.start_date) }} ถึง {{ formatDate(viewingContract.end_date) }}</p>
          <p><strong>ยอดชำระสุทธิ:</strong> ฿{{ Number(viewingContract.net_price).toLocaleString() }}</p>
          <p class="text-xs text-slate-500 pt-2 border-t border-slate-100">
            สัญญาฉบับนี้อยู่ภายใต้ข้อกำหนดการใช้งานและนโยบายการเช่ายืมของแพลตฟอร์ม RentAll
          </p>
        </div>
        <div class="flex gap-2 justify-end pt-2">
          <button @click="printContract" class="btn-press px-4 py-2 rounded-xl bg-slate-100 text-slate-800 text-xs font-bold">พิมพ์สัญญา</button>
          <button @click="viewingContract = null" class="btn-press px-4 py-2 rounded-xl bg-brand-900 text-white text-xs font-bold">ปิด</button>
        </div>
      </div>
    </div>

    <!-- Chat Modal -->
    <div v-if="showChatModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-slate-900/50" @click="showChatModal = false"></div>
      <div class="relative bg-white rounded-2xl w-full max-w-md h-[70vh] flex flex-col overflow-hidden shadow-2xl z-10">
        <div class="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 class="font-bold text-sm text-slate-900">{{ currentChatLender?.lender }}</h3>
            <p class="text-[11px] text-teal-700">อ้างอิง {{ currentChatLender?.orderId }}</p>
          </div>
          <button @click="showChatModal = false" class="text-slate-400 hover:text-slate-700 font-bold">✕</button>
        </div>
        <div class="flex-1 p-4 overflow-y-auto bg-slate-50 space-y-3">
          <div v-for="(msg, i) in chatMessages" :key="i" :class="['flex', msg.isMe ? 'justify-end' : 'justify-start']">
            <div :class="['max-w-[80%] px-3.5 py-2 rounded-2xl text-sm', msg.isMe ? 'bg-brand-900 text-white' : 'bg-white border border-slate-200 text-slate-800']">
              <p>{{ msg.text }}</p>
              <span class="block text-[10px] opacity-65 mt-1 text-right">{{ msg.time }}</span>
            </div>
          </div>
        </div>
        <form @submit.prevent="sendMessage" class="p-3 bg-white border-t border-slate-100 flex gap-2">
          <input v-model="newMessage" type="text" placeholder="พิมพ์ข้อความ..." class="flex-1 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-teal-600" />
          <button type="submit" class="btn-press px-4 py-2 rounded-xl bg-teal-600 text-white text-sm font-bold">ส่ง</button>
        </form>
      </div>
    </div>

    <!-- Review Modal -->
    <div v-if="showReviewModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-slate-900/50" @click="showReviewModal = false"></div>
      <div class="relative bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl z-10 space-y-4">
        <h3 class="font-display font-bold text-lg text-brand-900">ให้คะแนนรีวิวสินค้า</h3>
        <div class="flex gap-2">
          <button
            v-for="s in [1, 2, 3, 4, 5]"
            :key="s"
            type="button"
            @click="reviewForm.rating = s"
            :class="['w-10 h-10 rounded-xl font-bold border', reviewForm.rating >= s ? 'bg-amber-50 border-amber-400 text-amber-600' : 'bg-slate-50 border-slate-200 text-slate-400']"
          >
            ★
          </button>
        </div>
        <textarea v-model="reviewForm.comment" rows="3" class="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-teal-600" placeholder="บอกเล่าประสบการณ์การเช่าสินค้า..."></textarea>
        <div class="flex gap-2 justify-end">
          <button @click="showReviewModal = false" class="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold">ยกเลิก</button>
          <button @click="handleReviewSubmit" class="btn-press px-5 py-2 rounded-xl bg-teal-600 text-white text-xs font-bold">ส่งรีวิว</button>
        </div>
      </div>
    </div>
  </div>
</template>