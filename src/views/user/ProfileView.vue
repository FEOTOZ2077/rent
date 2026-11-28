<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { useAuth } from '@/composables/useAuth'
import { useToast } from '@/composables/useToast'

const router = useRouter()
const { user, logout, updateProfile, syncCurrentUser } = useAuth()
const toast = useToast()

const isEditing = ref(false)
const isSaving = ref(false)

const editForm = reactive({
  firstName: '',
  lastName: '',
  phone: '',
  address: '',
  storeName: '',
})

const loadForm = () => {
  editForm.firstName = user.firstName || ''
  editForm.lastName = user.lastName || ''
  editForm.phone = user.phone || ''
  editForm.address = user.address || ''
  editForm.storeName = user.storeName || ''
}

onMounted(() => {
  syncCurrentUser()
  loadForm()
})

const handleSave = async () => {
  isSaving.value = true
  try {
    await updateProfile({ ...editForm })
    isEditing.value = false
    toast.success('บันทึกข้อมูลโปรไฟล์เรียบร้อยแล้ว')
  } catch (err) {
    toast.error(err.message)
  } finally {
    isSaving.value = false
  }
}

const handleLogout = async () => {
  await logout()
  toast.info('ออกจากระบบเรียบร้อยแล้ว')
  router.push('/auth')
}
</script>

<template>
  <div class="bg-slate-50 min-h-screen py-8 px-4 sm:px-6 lg:px-10">
    <div class="max-w-4xl mx-auto space-y-6">
      <!-- Profile Header Card -->
      <section class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div class="h-28 bg-gradient-to-r from-brand-950 via-brand-900 to-teal-900"></div>
        <div class="px-6 pb-6 -mt-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div class="flex flex-col sm:flex-row sm:items-end gap-4">
            <img :src="user.avatar" :alt="user.name" class="w-24 h-24 rounded-2xl border-4 border-white shadow-md object-cover bg-white" />
            <div class="pb-1">
              <div class="flex flex-wrap items-center gap-2 mb-1">
                <span
                  :class="[
                    'text-[11px] font-bold px-2.5 py-0.5 rounded-full uppercase',
                    user.role === 'admin'
                      ? 'bg-rose-100 text-rose-700'
                      : user.role === 'lender'
                        ? 'bg-teal-100 text-teal-800'
                        : 'bg-brand-100 text-brand-900',
                  ]"
                >
                  {{ user.role === 'admin' ? 'Admin (ผู้ดูแลระบบ)' : user.role === 'lender' ? 'Lender (ผู้ให้เช่า)' : 'User (ผู้เช่า)' }}
                </span>
                <span
                  :class="[
                    'text-[11px] font-bold px-2.5 py-0.5 rounded-full',
                    user.kycStatus === 'verified'
                      ? 'bg-emerald-100 text-emerald-700'
                      : user.kycStatus === 'pending'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-slate-100 text-slate-600',
                  ]"
                >
                  {{
                    user.kycStatus === 'verified'
                      ? 'ยืนยันตัวตน KYC แล้ว'
                      : user.kycStatus === 'pending'
                        ? 'รอแอดมินตรวจสอบ KYC'
                        : 'ยังไม่ยืนยันตัวตน'
                  }}
                </span>
              </div>
              <h1 class="text-2xl font-display font-bold text-slate-900">{{ user.name }}</h1>
              <p class="text-xs text-slate-500">{{ user.email }} • @{{ user.username }}</p>
            </div>
          </div>

          <div class="flex flex-wrap gap-2">
            <button @click="isEditing = !isEditing; loadForm()" class="btn-press px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold">
              {{ isEditing ? 'ยกเลิก' : 'แก้ไขข้อมูล' }}
            </button>
            <RouterLink v-if="user.role === 'admin'" to="/admin/dashboard" class="btn-press px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold">
              หลังบ้านแอดมิน
            </RouterLink>
            <RouterLink v-else-if="user.role === 'lender'" to="/lender/dashboard" class="btn-press px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold">
              หลังบ้านร้านค้า
            </RouterLink>
            <RouterLink v-else to="/lender/register" class="btn-press px-4 py-2 rounded-xl bg-brand-900 hover:bg-brand-800 text-white text-xs font-bold">
              สมัครเป็นผู้ให้เช่า
            </RouterLink>
          </div>
        </div>
      </section>

      <!-- KYC Verification Banner for General Users -->
      <section
        v-if="user.role === 'user' && user.kycStatus !== 'verified'"
        class="p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        :class="user.kycStatus === 'pending' ? 'bg-amber-50 border-amber-200' : 'bg-teal-50 border-teal-200'"
      >
        <div>
          <h2 class="font-display font-bold text-base text-slate-900">
            {{ user.kycStatus === 'pending' ? 'คำขอยืนยันตัวตนอยู่ระหว่างการตรวจสอบ' : 'ยืนยันตัวตนเพื่อเป็นผู้เช่าสินค้า' }}
          </h2>
          <p class="text-xs sm:text-sm text-slate-600 mt-0.5">
            {{
              user.kycStatus === 'pending'
                ? 'ผู้ดูแลระบบได้รับเอกสารของคุณแล้ว คุณสามารถสลับไปบัญชี Admin เพื่ออนุมัติหรือแก้ไขเอกสารได้'
                : 'กรอกรายละเอียดส่วนตัวและแนบบัตรประชาชนเพื่อเปิดสิทธิ์เช่าสินค้าทุกประเภทบน RentAll'
            }}
          </p>
        </div>
        <RouterLink to="/verify" class="btn-press px-5 py-2.5 rounded-xl bg-brand-900 text-white text-xs font-bold whitespace-nowrap text-center">
          {{ user.kycStatus === 'pending' ? 'ดู/แก้ไขข้อมูล KYC' : 'ยืนยันตัวตนตอนนี้ →' }}
        </RouterLink>
      </section>

      <!-- Profile Details / Edit Form -->
      <section class="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <h2 class="font-display font-bold text-lg text-brand-900 mb-4">ข้อมูลส่วนตัวและการติดต่อ</h2>

        <form v-if="isEditing" @submit.prevent="handleSave" class="space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">ชื่อจริง</label>
              <input v-model="editForm.firstName" type="text" required class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-teal-600" />
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">นามสกุล</label>
              <input v-model="editForm.lastName" type="text" required class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-teal-600" />
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">เบอร์โทรศัพท์</label>
              <input v-model="editForm.phone" type="tel" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-teal-600" />
            </div>
            <div v-if="user.role === 'lender'">
              <label class="block text-xs font-bold text-slate-700 mb-1">ชื่อร้านค้า</label>
              <input v-model="editForm.storeName" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-teal-600" />
            </div>
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">ที่อยู่รับ-ส่งสินค้า</label>
            <textarea v-model="editForm.address" rows="3" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-teal-600 resize-none"></textarea>
          </div>
          <div class="flex gap-2 justify-end">
            <button type="button" @click="isEditing = false" class="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold">ยกเลิก</button>
            <button type="submit" :disabled="isSaving" class="btn-press px-5 py-2 rounded-xl bg-teal-600 text-white text-xs font-bold">
              {{ isSaving ? 'กำลังบันทึก...' : 'บันทึกการเปลี่ยนแปลง' }}
            </button>
          </div>
        </form>

        <dl v-else class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <dt class="text-xs text-slate-500">ชื่อ-นามสกุล</dt>
            <dd class="font-semibold text-slate-900 mt-0.5">{{ user.name || '-' }}</dd>
          </div>
          <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <dt class="text-xs text-slate-500">เบอร์โทรศัพท์</dt>
            <dd class="font-semibold text-slate-900 mt-0.5">{{ user.phone || 'ยังไม่ระบุ' }}</dd>
          </div>
          <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 sm:col-span-2">
            <dt class="text-xs text-slate-500">ที่อยู่รับ-ส่งสินค้า</dt>
            <dd class="font-semibold text-slate-900 mt-0.5">{{ user.address || 'ยังไม่ระบุ' }}</dd>
          </div>
        </dl>
      </section>

      <!-- Quick Links & Logout -->
      <div class="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl border border-slate-200 p-5">
        <div class="flex flex-wrap gap-3 text-sm font-semibold">
          <RouterLink to="/contract" class="text-brand-900 hover:text-teal-700">สัญญาเช่าของฉัน →</RouterLink>
          <RouterLink to="/policy" class="text-slate-600 hover:text-brand-900">นโยบายเว็บไซต์ →</RouterLink>
        </div>
        <button @click="handleLogout" class="btn-press px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold">
          ออกจากระบบ
        </button>
      </div>
    </div>
  </div>
</template>