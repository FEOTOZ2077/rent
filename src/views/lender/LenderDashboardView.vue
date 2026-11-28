<script setup>
import { ref, computed, reactive, onMounted } from 'vue'
import { useAuth } from '@/composables/useAuth'
import { useItems } from '@/composables/useItems'
import { useBookings } from '@/composables/useBookings'
import { useToast } from '@/composables/useToast'

const { user } = useAuth()
const { items: myItems, fetchLenderItems, createItem, updateItem, deleteItem, toggleItemActive } = useItems()
const { bookings, fetchLenderBookings, updateStatus } = useBookings()
const toast = useToast()

const activeTab = ref('overview')
const showItemModal = ref(false)
const isEditing = ref(false)
const isSaving = ref(false)

const itemForm = reactive({
  id: null,
  title: '',
  description: '',
  category: 'กล้องและเลนส์',
  location: 'กทม.',
  price_daily: 500,
  price_hourly: 100,
  deposit: 1000,
  images: '',
})

const categories = [
  'รถยนต์/ยานพาหนะ',
  'อสังหาริมทรัพย์',
  'กล้องและเลนส์',
  'อุปกรณ์แคมป์ปิ้ง',
  'ชุดออกงาน',
  'เครื่องมือช่าง',
  'อุปกรณ์เกมมิ่ง',
]

const refreshAll = async () => {
  if (!user.id) return
  await Promise.all([fetchLenderItems(user.id), fetchLenderBookings(user.id)])
}

onMounted(refreshAll)

const totalRevenue = computed(() =>
  bookings.value.filter((b) => b.status === 'completed').reduce((s, b) => s + Number(b.net_price || 0), 0)
)
const activeOrdersCount = computed(() => bookings.value.filter((b) => b.status === 'active').length)
const activeItemsCount = computed(() => myItems.value.filter((i) => i.is_active).length)

const openAddItem = () => {
  isEditing.value = false
  Object.assign(itemForm, {
    id: null,
    title: '',
    description: '',
    category: 'กล้องและเลนส์',
    location: 'กทม.',
    price_daily: 500,
    price_hourly: 100,
    deposit: 1000,
    images: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&q=80&w=1000',
  })
  showItemModal.value = true
}

const openEditItem = (item) => {
  isEditing.value = true
  Object.assign(itemForm, {
    id: item.id,
    title: item.title,
    description: item.description,
    category: item.category,
    location: item.location,
    price_daily: item.price_daily,
    price_hourly: item.price_hourly,
    deposit: item.deposit || 1000,
    images: (item.images || []).join(', '),
  })
  showItemModal.value = true
}

const handleSaveItem = async () => {
  if (!itemForm.title.trim()) {
    toast.error('กรุณาระบุชื่อสินค้า')
    return
  }
  isSaving.value = true
  try {
    const payload = {
      lender_id: user.id,
      title: itemForm.title.trim(),
      description: itemForm.description.trim(),
      category: itemForm.category,
      location: itemForm.location.trim(),
      price_daily: Number(itemForm.price_daily),
      price_hourly: Number(itemForm.price_hourly),
      deposit: Number(itemForm.deposit),
      images: itemForm.images.split(',').map((s) => s.trim()).filter(Boolean),
    }
    if (isEditing.value) {
      await updateItem(itemForm.id, payload)
      toast.success('อัปเดตข้อมูลสินค้าเรียบร้อยแล้ว')
    } else {
      await createItem(payload)
      toast.success('เพิ่มสินค้าใหม่เข้าระบบเรียบร้อยแล้ว')
    }
    showItemModal.value = false
    await fetchLenderItems(user.id)
  } catch (err) {
    toast.error(err.message)
  } finally {
    isSaving.value = false
  }
}

const handleToggleItem = async (item) => {
  await toggleItemActive(item.id)
  await fetchLenderItems(user.id)
  toast.info(item.is_active ? 'ซ่อนสินค้าชั่วคราวแล้ว' : 'เปิดให้เช่าสินค้าแล้ว')
}

const handleDeleteItem = async (item) => {
  await deleteItem(item.id)
  await fetchLenderItems(user.id)
  toast.info(`ลบสินค้า "${item.title}" แล้ว`)
}

const handleOrderStatus = async (bookingId, status) => {
  await updateStatus(bookingId, status)
  await fetchLenderBookings(user.id)
  toast.success(status === 'completed' ? 'ยืนยันรับคืนสินค้าเรียบร้อยแล้ว' : 'อัปเดตสถานะออเดอร์แล้ว')
}
</script>

<template>
  <div class="bg-slate-50 min-h-screen pb-16">
    <!-- Lender Header -->
    <div class="bg-brand-950 text-white py-9 px-4 sm:px-6 lg:px-10">
      <div class="max-w-[1280px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span class="inline-block text-[11px] font-bold uppercase tracking-wider text-teal-300 bg-white/10 px-3 py-1 rounded-full mb-2">
            Lender Back-Office
          </span>
          <h1 class="text-2xl sm:text-3xl font-display font-bold">หลังบ้านร้านค้า: {{ user.storeName || user.name }}</h1>
          <p class="text-xs sm:text-sm text-slate-300 mt-1">จัดการสินค้าปล่อยเช่า ออเดอร์ลูกค้า และติดตามรายได้ของร้าน</p>
        </div>
        <div class="flex items-center gap-3">
          <div class="bg-white/10 border border-white/15 px-5 py-3 rounded-2xl">
            <p class="text-[11px] text-slate-300">รายได้สะสม (เสร็จสิ้น)</p>
            <p class="text-2xl font-display font-bold text-teal-300">฿{{ totalRevenue.toLocaleString() }}</p>
          </div>
          <button @click="openAddItem" class="btn-press px-5 py-3.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-sm font-bold shadow-sm">
            + เพิ่มสินค้าใหม่
          </button>
        </div>
      </div>
    </div>

    <div class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-7 space-y-6">
      <!-- Tabs -->
      <div class="flex gap-2 overflow-x-auto pb-1">
        <button
          v-for="t in [
            { id: 'overview', label: 'ภาพรวมร้านค้า' },
            { id: 'orders', label: `ออเดอร์ลูกค้า (${bookings.length})` },
            { id: 'items', label: `สินค้าของฉัน (${myItems.length})` },
          ]"
          :key="t.id"
          @click="activeTab = t.id"
          :class="[
            'btn-press px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold border whitespace-nowrap transition',
            activeTab === t.id ? 'bg-brand-900 text-white border-brand-900' : 'bg-white text-slate-700 border-slate-200',
          ]"
        >
          {{ t.label }}
        </button>
      </div>

      <!-- Tab: Overview -->
      <div v-if="activeTab === 'overview'" class="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <p class="text-xs font-bold text-slate-500 uppercase">ออเดอร์กำลังเช่าอยู่</p>
          <p class="text-3xl font-display font-bold text-amber-600 mt-2">{{ activeOrdersCount }}</p>
          <p class="text-xs text-slate-500 mt-1">รายการที่ต้องติดตามการส่งคืน</p>
        </div>
        <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <p class="text-xs font-bold text-slate-500 uppercase">สินค้าเปิดให้เช่า</p>
          <p class="text-3xl font-display font-bold text-brand-900 mt-2">{{ activeItemsCount }} / {{ myItems.length }}</p>
          <p class="text-xs text-slate-500 mt-1">รายการที่แสดงผลหน้าเว็บไซต์</p>
        </div>
        <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <p class="text-xs font-bold text-slate-500 uppercase">คะแนนความน่าเชื่อถือร้าน</p>
          <p class="text-3xl font-display font-bold text-teal-700 mt-2">★ {{ user.rating || 4.9 }}</p>
          <p class="text-xs text-slate-500 mt-1">สถานะร้านค้าผ่านการยืนยันตัวตนแล้ว</p>
        </div>
      </div>

      <!-- Tab: Orders -->
      <div v-else-if="activeTab === 'orders'" class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div class="p-5 border-b border-slate-100">
          <h2 class="font-display font-bold text-lg text-brand-900">รายการออเดอร์จากผู้เช่า</h2>
        </div>
        <div v-if="bookings.length === 0" class="p-12 text-center text-sm text-slate-500">ยังไม่มีรายการสั่งเช่า</div>
        <div v-else class="overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead class="bg-slate-50 text-xs text-slate-500 uppercase">
              <tr>
                <th class="p-4">Order ID</th>
                <th class="p-4">สินค้า</th>
                <th class="p-4">ผู้เช่า</th>
                <th class="p-4 text-right">ยอดสุทธิ</th>
                <th class="p-4 text-center">สถานะ</th>
                <th class="p-4 text-center">จัดการ</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="b in bookings" :key="b.id" class="hover:bg-slate-50">
                <td class="p-4 font-mono text-xs font-bold text-teal-700">{{ b.order_id }}</td>
                <td class="p-4 font-semibold text-slate-800 max-w-[240px] truncate">{{ b.item?.title }}</td>
                <td class="p-4 text-slate-600">{{ b.renter?.first_name }} ({{ b.renter?.phone }})</td>
                <td class="p-4 text-right font-bold text-brand-900">฿{{ Number(b.net_price).toLocaleString() }}</td>
                <td class="p-4 text-center">
                  <span
                    :class="[
                      'px-2.5 py-1 rounded-full text-xs font-bold',
                      b.status === 'active'
                        ? 'bg-amber-100 text-amber-800'
                        : b.status === 'completed'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-100 text-slate-600',
                    ]"
                  >
                    {{ b.status === 'active' ? 'กำลังเช่า' : b.status === 'completed' ? 'คืนของแล้ว' : 'ยกเลิก' }}
                  </span>
                </td>
                <td class="p-4 text-center">
                  <div v-if="b.status === 'active'" class="flex justify-center gap-2">
                    <button @click="handleOrderStatus(b.id, 'completed')" class="btn-press px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold">
                      รับคืนสินค้า
                    </button>
                    <button @click="handleOrderStatus(b.id, 'cancelled')" class="btn-press px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold">
                      ยกเลิก
                    </button>
                  </div>
                  <span v-else class="text-xs text-slate-400">ดำเนินการแล้ว</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Tab: Items -->
      <div v-else class="space-y-4">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <div v-for="item in myItems" :key="item.id" class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
            <div class="aspect-[16/10] bg-slate-100 relative">
              <img :src="item.images?.[0]" :alt="item.title" class="w-full h-full object-cover" />
              <span
                :class="[
                  'absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-bold',
                  item.is_active ? 'bg-emerald-600 text-white' : 'bg-slate-700 text-white',
                ]"
              >
                {{ item.is_active ? 'เปิดให้เช่า' : 'ซ่อนอยู่' }}
              </span>
            </div>
            <div class="p-4 flex-1 flex flex-col justify-between space-y-3">
              <div>
                <p class="text-xs text-teal-700 font-semibold">{{ item.category }} • {{ item.location }}</p>
                <h3 class="font-display font-bold text-slate-900 text-base line-clamp-1 mt-0.5">{{ item.title }}</h3>
                <p class="text-sm font-bold text-brand-900 mt-1">฿{{ item.price_daily.toLocaleString() }}/วัน</p>
              </div>
              <div class="flex gap-2 pt-2 border-t border-slate-100">
                <button @click="openEditItem(item)" class="btn-press flex-1 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold">แก้ไข</button>
                <button @click="handleToggleItem(item)" class="btn-press flex-1 py-2 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold">
                  {{ item.is_active ? 'ซ่อน' : 'เปิดขาย' }}
                </button>
                <button @click="handleDeleteItem(item)" class="btn-press px-3 py-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold">ลบ</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Add/Edit Item Modal -->
    <div v-if="showItemModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-slate-900/50" @click="showItemModal = false"></div>
      <div class="relative bg-white rounded-2xl max-w-xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl z-10">
        <div class="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
          <h2 class="font-display font-bold text-lg text-brand-900">{{ isEditing ? 'แก้ไขข้อมูลสินค้า' : 'เพิ่มสินค้าปล่อยเช่าใหม่' }}</h2>
          <button @click="showItemModal = false" class="text-slate-400 hover:text-slate-700 font-bold">✕</button>
        </div>
        <form @submit.prevent="handleSaveItem" class="p-6 overflow-y-auto space-y-4">
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">ชื่อสินค้า *</label>
            <input v-model="itemForm.title" required type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-teal-600" />
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">หมวดหมู่</label>
              <select v-model="itemForm.category" class="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm">
                <option v-for="c in categories" :key="c" :value="c">{{ c }}</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">พื้นที่ / จังหวัด *</label>
              <input v-model="itemForm.location" required type="text" class="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm" />
            </div>
          </div>
          <div class="grid grid-cols-3 gap-3">
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">ราคา/วัน (฿) *</label>
              <input v-model.number="itemForm.price_daily" required type="number" min="1" class="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold" />
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">ราคา/ชม. (฿)</label>
              <input v-model.number="itemForm.price_hourly" type="number" min="0" class="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold" />
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">ค่ามัดจำ (฿)</label>
              <input v-model.number="itemForm.deposit" type="number" min="0" class="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold" />
            </div>
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">URL รูปภาพ (คั่นด้วยลูกน้ำได้)</label>
            <input v-model="itemForm.images" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm" />
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">รายละเอียดสินค้า</label>
            <textarea v-model="itemForm.description" rows="3" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm resize-none"></textarea>
          </div>
          <div class="flex gap-2 justify-end pt-2">
            <button type="button" @click="showItemModal = false" class="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold">ยกเลิก</button>
            <button type="submit" :disabled="isSaving" class="btn-press px-6 py-2.5 rounded-xl bg-teal-600 text-white text-xs font-bold">
              {{ isSaving ? 'กำลังบันทึก...' : 'บันทึกสินค้า' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>