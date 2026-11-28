<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuth } from '@/composables/useAuth'
import { useItems } from '@/composables/useItems'
import { useBookings } from '@/composables/useBookings'
import { useToast } from '@/composables/useToast'

const {
  getAllUsers,
  updateUserRole,
  toggleUserSuspend,
  getKycApplications,
  reviewKycApplication,
} = useAuth()
const { items: allItems, fetchAllItems, toggleItemActive, deleteItem } = useItems()
const { bookings: allBookings, fetchAllBookings } = useBookings()
const toast = useToast()

const activeTab = ref('kyc')
const allUsers = ref([])
const kycApps = ref([])
const userSearch = ref('')
const isLoading = ref(true)

const loadDashboard = async () => {
  isLoading.value = true
  const [users, apps] = await Promise.all([
    getAllUsers(),
    getKycApplications(),
    fetchAllItems(),
    fetchAllBookings(),
  ])
  allUsers.value = users
  kycApps.value = apps
  isLoading.value = false
}

onMounted(loadDashboard)

const pendingKycCount = computed(() => kycApps.value.filter((a) => a.status === 'pending').length)
const lendersCount = computed(() => allUsers.value.filter((u) => u.role === 'lender').length)
const totalGmv = computed(() => allBookings.value.reduce((s, b) => s + Number(b.net_price || 0), 0))
const platformRevenue = computed(() => allBookings.value.length * 150)

const filteredUsers = computed(() => {
  const q = userSearch.value.trim().toLowerCase()
  if (!q) return allUsers.value
  return allUsers.value.filter(
    (u) =>
      (u.first_name || '').toLowerCase().includes(q) ||
      (u.email || '').toLowerCase().includes(q) ||
      (u.username || '').toLowerCase().includes(q)
  )
})

const handleReviewKyc = async (app, decision) => {
  await reviewKycApplication(app.id, decision)
  await loadDashboard()
  toast.success(
    decision === 'approved'
      ? `อนุมัติคำขอของ ${app.user_name} เรียบร้อยแล้ว`
      : `ปฏิเสธคำขอของ ${app.user_name} แล้ว`
  )
}

const handleChangeRole = async (u, newRole) => {
  await updateUserRole(u.id, newRole)
  await loadDashboard()
  toast.success(`เปลี่ยนบทบาทของ ${u.email} เป็น ${newRole.toUpperCase()} แล้ว`)
}

const handleToggleSuspend = async (u) => {
  await toggleUserSuspend(u.id)
  await loadDashboard()
  toast.info(u.is_suspended ? `ปลดระงับบัญชี ${u.email} แล้ว` : `ระงับบัญชี ${u.email} ชั่วคราวแล้ว`)
}

const handleToggleItem = async (item) => {
  await toggleItemActive(item.id)
  await fetchAllItems()
  toast.info(item.is_active ? 'ระงับการแสดงผลสินค้าแล้ว' : 'ปลดระงับสินค้าแล้ว')
}

const handleDeleteItem = async (item) => {
  await deleteItem(item.id)
  await fetchAllItems()
  toast.info(`ลบสินค้า "${item.title}" ออกจากระบบแล้ว`)
}
</script>

<template>
  <div class="bg-slate-50 min-h-screen pb-16">
    <!-- Admin Header -->
    <div class="bg-brand-950 text-white py-9 px-4 sm:px-6 lg:px-10 border-b border-slate-800">
      <div class="max-w-[1320px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span class="inline-block text-[11px] font-bold uppercase tracking-wider text-rose-300 bg-rose-500/20 border border-rose-500/30 px-3 py-1 rounded-full mb-2">
            Admin Control Center
          </span>
          <h1 class="text-2xl sm:text-3xl font-display font-bold">หลังบ้านผู้ดูแลระบบ RentAll</h1>
          <p class="text-xs sm:text-sm text-slate-300 mt-1">ตรวจสอบคำขอยืนยันตัวตน (KYC) จัดการบทบาทผู้ใช้ ควบคุมสินค้า และดูยอดธุรกรรมทั้งหมด</p>
        </div>
        <div class="bg-white/10 border border-white/15 px-5 py-3 rounded-2xl text-left md:text-right">
          <p class="text-[11px] text-slate-300 uppercase">ยอดเงินหมุนเวียนรวม (GMV)</p>
          <p class="text-2xl sm:text-3xl font-display font-bold text-teal-300">฿{{ totalGmv.toLocaleString() }}</p>
        </div>
      </div>
    </div>

    <div class="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 py-7 space-y-6">
      <!-- KPI Cards -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p class="text-xs font-bold text-slate-500 uppercase">คำขอ KYC รอตรวจ</p>
          <p class="text-3xl font-display font-bold text-amber-600 mt-1.5">{{ pendingKycCount }}</p>
        </div>
        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p class="text-xs font-bold text-slate-500 uppercase">ผู้ใช้ทั้งหมด / ร้านค้า</p>
          <p class="text-3xl font-display font-bold text-brand-900 mt-1.5">
            {{ allUsers.length }} <span class="text-base text-slate-400">/ {{ lendersCount }}</span>
          </p>
        </div>
        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p class="text-xs font-bold text-slate-500 uppercase">สินค้าในระบบ</p>
          <p class="text-3xl font-display font-bold text-teal-700 mt-1.5">{{ allItems.length }}</p>
        </div>
        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p class="text-xs font-bold text-slate-500 uppercase">ค่าธรรมเนียมแพลตฟอร์ม</p>
          <p class="text-3xl font-display font-bold text-emerald-700 mt-1.5">฿{{ platformRevenue.toLocaleString() }}</p>
        </div>
      </div>

      <!-- Tabs -->
      <div class="flex gap-2 overflow-x-auto pb-1">
        <button
          v-for="tab in [
            { id: 'kyc', label: `อนุมัติยืนยันตัวตน / เปิดร้าน (${pendingKycCount})` },
            { id: 'users', label: `จัดการผู้ใช้และบทบาท (${allUsers.length})` },
            { id: 'items', label: `ควบคุมสินค้า (${allItems.length})` },
            { id: 'transactions', label: `บันทึกธุรกรรม (${allBookings.length})` },
          ]"
          :key="tab.id"
          @click="activeTab = tab.id"
          :class="[
            'btn-press px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold border whitespace-nowrap transition',
            activeTab === tab.id ? 'bg-brand-900 text-white border-brand-900' : 'bg-white text-slate-700 border-slate-200',
          ]"
        >
          {{ tab.label }}
        </button>
      </div>

      <div v-if="isLoading" class="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
        กำลังโหลดข้อมูลหลังบ้าน...
      </div>

      <!-- Tab 1: KYC Queue -->
      <div v-else-if="activeTab === 'kyc'" class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div class="p-5 border-b border-slate-100">
          <h2 class="font-display font-bold text-lg text-brand-900">รายการคำขอยืนยันตัวตนผู้เช่า (Renter KYC) และสมัครผู้ให้เช่า (Lender)</h2>
        </div>
        <div v-if="kycApps.length === 0" class="p-12 text-center text-sm text-slate-500">ยังไม่มีคำขอยืนยันตัวตนในระบบ</div>
        <div v-else class="divide-y divide-slate-100">
          <div v-for="app in kycApps" :key="app.id" class="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div class="space-y-1">
              <div class="flex flex-wrap items-center gap-2">
                <span
                  :class="[
                    'px-2.5 py-0.5 rounded-full text-[11px] font-bold',
                    app.application_type === 'lender_kyc' ? 'bg-teal-100 text-teal-800' : 'bg-brand-100 text-brand-900',
                  ]"
                >
                  {{ app.application_type === 'lender_kyc' ? 'สมัครผู้ให้เช่า (Lender)' : 'ยืนยันตัวตนผู้เช่า (Renter KYC)' }}
                </span>
                <span
                  :class="[
                    'px-2.5 py-0.5 rounded-full text-[11px] font-bold',
                    app.status === 'pending'
                      ? 'bg-amber-100 text-amber-800'
                      : app.status === 'approved'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-rose-100 text-rose-700',
                  ]"
                >
                  {{ app.status === 'pending' ? 'รอตรวจสอบ' : app.status === 'approved' ? 'อนุมัติแล้ว' : 'ปฏิเสธ' }}
                </span>
              </div>
              <p class="font-bold text-slate-900">{{ app.full_name }} ({{ app.user_email }})</p>
              <p class="text-xs text-slate-600">
                โทร: {{ app.phone }} • เลขบัตร: {{ app.id_card_masked }} • ที่อยู่: {{ app.address }}
              </p>
              <p v-if="app.store_name" class="text-xs text-teal-800 font-semibold">
                ร้านค้า: {{ app.store_name }} • บัญชีรับเงิน: {{ app.bank_info }}
              </p>
              <p class="text-[11px] text-slate-500">เอกสารแนบ: {{ (app.documents || []).join(', ') }}</p>
            </div>

            <div v-if="app.status === 'pending'" class="flex gap-2 flex-shrink-0">
              <button @click="handleReviewKyc(app, 'approved')" class="btn-press px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">
                อนุมัติคำขอ
              </button>
              <button @click="handleReviewKyc(app, 'rejected')" class="btn-press px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold border border-rose-200">
                ปฏิเสธ
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Tab 2: Users & Roles -->
      <div v-else-if="activeTab === 'users'" class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div class="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 class="font-display font-bold text-lg text-brand-900">รายชื่อผู้ใช้งานและการแยกบทบาท</h2>
          <input v-model="userSearch" type="search" placeholder="ค้นหาชื่อ อีเมล หรือ username..." class="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs outline-none focus:border-teal-600 w-full sm:w-64" />
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead class="bg-slate-50 text-xs text-slate-500 uppercase">
              <tr>
                <th class="p-4">ผู้ใช้งาน</th>
                <th class="p-4">อีเมล</th>
                <th class="p-4">KYC</th>
                <th class="p-4">บทบาท (Role)</th>
                <th class="p-4 text-center">จัดการสิทธิ์ / สถานะ</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="u in filteredUsers" :key="u.id" class="hover:bg-slate-50">
                <td class="p-4">
                  <div class="font-bold text-slate-900">{{ u.first_name }} {{ u.last_name }}</div>
                  <div class="text-xs text-slate-500">@{{ u.username }}</div>
                </td>
                <td class="p-4 text-slate-600">{{ u.email }}</td>
                <td class="p-4">
                  <span
                    :class="[
                      'px-2.5 py-0.5 rounded-full text-xs font-bold',
                      u.kyc_status === 'verified'
                        ? 'bg-emerald-100 text-emerald-800'
                        : u.kyc_status === 'pending'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-100 text-slate-600',
                    ]"
                  >
                    {{ u.kyc_status }}
                  </span>
                </td>
                <td class="p-4">
                  <span
                    :class="[
                      'px-2.5 py-0.5 rounded-full text-xs font-bold uppercase',
                      u.role === 'admin'
                        ? 'bg-rose-100 text-rose-700'
                        : u.role === 'lender'
                          ? 'bg-teal-100 text-teal-800'
                          : 'bg-slate-100 text-slate-700',
                    ]"
                  >
                    {{ u.role }}
                  </span>
                </td>
                <td class="p-4">
                  <div class="flex flex-wrap justify-center gap-1.5">
                    <button v-if="u.role !== 'user'" @click="handleChangeRole(u, 'user')" class="px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-semibold hover:bg-slate-100">User</button>
                    <button v-if="u.role !== 'lender'" @click="handleChangeRole(u, 'lender')" class="px-2.5 py-1 rounded-lg border border-teal-200 text-teal-700 text-xs font-semibold hover:bg-teal-50">Lender</button>
                    <button v-if="u.role !== 'admin'" @click="handleChangeRole(u, 'admin')" class="px-2.5 py-1 rounded-lg border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-50">Admin</button>
                    <button @click="handleToggleSuspend(u)" class="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200">
                      {{ u.is_suspended ? 'ปลดระงับ' : 'ระงับ' }}
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Tab 3: Items Moderation -->
      <div v-else-if="activeTab === 'items'" class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div class="p-5 border-b border-slate-100">
          <h2 class="font-display font-bold text-lg text-brand-900">ตรวจสอบและควบคุมสินค้าทั้งหมด</h2>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead class="bg-slate-50 text-xs text-slate-500 uppercase">
              <tr>
                <th class="p-4">สินค้า</th>
                <th class="p-4">ร้านค้า</th>
                <th class="p-4 text-right">ราคา/วัน</th>
                <th class="p-4 text-center">สถานะ</th>
                <th class="p-4 text-center">จัดการ</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="item in allItems" :key="item.id" class="hover:bg-slate-50">
                <td class="p-4 flex items-center gap-3">
                  <img :src="item.images?.[0]" :alt="item.title" class="w-11 h-11 rounded-lg object-cover border border-slate-200" />
                  <div>
                    <p class="font-bold text-slate-900 line-clamp-1 max-w-[260px]">{{ item.title }}</p>
                    <p class="text-xs text-slate-500">{{ item.category }}</p>
                  </div>
                </td>
                <td class="p-4 text-slate-600">{{ item.lender?.first_name }}</td>
                <td class="p-4 text-right font-bold text-brand-900">฿{{ item.price_daily.toLocaleString() }}</td>
                <td class="p-4 text-center">
                  <span :class="['px-2.5 py-0.5 rounded-full text-xs font-bold', item.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-700']">
                    {{ item.is_active ? 'ออนไลน์' : 'ถูกระงับ' }}
                  </span>
                </td>
                <td class="p-4 text-center">
                  <div class="flex justify-center gap-2">
                    <button @click="handleToggleItem(item)" :class="['btn-press px-3 py-1.5 rounded-lg text-xs font-bold text-white', item.is_active ? 'bg-rose-600' : 'bg-emerald-600']">
                      {{ item.is_active ? 'ระงับ' : 'ปลดระงับ' }}
                    </button>
                    <button @click="handleDeleteItem(item)" class="btn-press px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold">ลบ</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Tab 4: Transactions -->
      <div v-else class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div class="p-5 border-b border-slate-100">
          <h2 class="font-display font-bold text-lg text-brand-900">บันทึกธุรกรรมเช่ายืมทั้งหมด</h2>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead class="bg-slate-50 text-xs text-slate-500 uppercase">
              <tr>
                <th class="p-4">Order ID</th>
                <th class="p-4">สินค้า</th>
                <th class="p-4">ผู้เช่า</th>
                <th class="p-4 text-right">ยอดสุทธิ</th>
                <th class="p-4 text-right">ค่าธรรมเนียม</th>
                <th class="p-4 text-center">สถานะ</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="b in allBookings" :key="b.id" class="hover:bg-slate-50">
                <td class="p-4 font-mono text-xs font-bold text-teal-700">{{ b.order_id }}</td>
                <td class="p-4 font-medium text-slate-800 max-w-[220px] truncate">{{ b.item?.title }}</td>
                <td class="p-4 text-slate-600">{{ b.renter?.email }}</td>
                <td class="p-4 text-right font-bold text-brand-900">฿{{ Number(b.net_price).toLocaleString() }}</td>
                <td class="p-4 text-right font-bold text-emerald-700">+฿150</td>
                <td class="p-4 text-center">
                  <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700 uppercase">{{ b.status }}</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>