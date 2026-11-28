<script setup>
import { reactive, ref, onMounted } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { useAuth } from '@/composables/useAuth'
import { useToast } from '@/composables/useToast'

const router = useRouter()
const { user, submitLenderApplication } = useAuth()
const toast = useToast()

const isSubmitting = ref(false)
const submittedApp = ref(null)

const form = reactive({
  firstName: '',
  lastName: '',
  phone: '',
  email: '',
  storeType: 'individual',
  storeName: '',
  address: '',
  idCard: '',
  idCardFront: '',
  selfie: '',
  bookBank: '',
  bankName: 'kbank',
  bankAccountName: '',
  bankAccountNo: '',
  acceptTerms: false,
  instantApprove: true,
})

onMounted(() => {
  form.firstName = user.firstName || ''
  form.lastName = user.lastName || ''
  form.phone = user.phone || ''
  form.email = user.email || ''
  form.address = user.address || ''
  form.bankAccountName = user.name || ''
})

const onFile = (field, e) => {
  const f = e.target.files?.[0]
  if (f) form[field] = f.name
}

const useSample = (field, name) => {
  form[field] = `${name}_sample.jpg`
}

const handleSubmit = async () => {
  if (!form.acceptTerms) {
    toast.error('กรุณายอมรับเงื่อนไขและนโยบายการเป็นผู้ให้เช่า')
    return
  }
  if (!form.idCardFront || !form.selfie || !form.bookBank) {
    toast.error('กรุณาแนบเอกสารสำคัญให้ครบทั้ง 3 รายการ')
    return
  }

  isSubmitting.value = true
  try {
    const res = await submitLenderApplication({ ...form })
    submittedApp.value = res
    toast.success(
      form.instantApprove
        ? 'เปิดร้านค้าผู้ให้เช่าสำเร็จแล้ว! เข้าสู่หลังบ้านร้านค้าได้ทันที'
        : 'ส่งใบสมัครผู้ให้เช่าเข้าคิวรอแอดมินตรวจสอบแล้ว'
    )
  } catch (err) {
    toast.error(err.message)
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="bg-slate-50 min-h-screen py-10 px-4">
    <div class="max-w-3xl mx-auto">
      <div v-if="submittedApp" class="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center">
        <div class="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4">
          <svg class="w-8 h-8" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h1 class="text-2xl font-display font-bold text-brand-900">
          {{ submittedApp.status === 'approved' ? 'อนุมัติสิทธิ์ผู้ให้เช่าเรียบร้อยแล้ว!' : 'ส่งใบสมัครเปิดร้านค้าเรียบร้อยแล้ว' }}
        </h1>
        <p class="text-sm text-slate-600 mt-2 mb-6">
          {{
            submittedApp.status === 'approved'
              ? 'คุณได้รับบทบาท Lender และสามารถเพิ่มสินค้าปล่อยเช่าในหลังบ้านร้านค้าได้ทันที'
              : 'ใบสมัครของคุณถูกส่งไปยังคิวตรวจสอบของ Admin Dashboard แล้ว'
          }}
        </p>
        <div class="flex flex-wrap justify-center gap-3">
          <button
            v-if="submittedApp.status === 'approved'"
            @click="router.push('/lender/dashboard')"
            class="btn-press px-6 py-3 rounded-xl bg-teal-600 text-white text-sm font-bold"
          >
            เข้าสู่หลังบ้านร้านค้า (Lender Dashboard)
          </button>
          <button @click="router.push('/profile')" class="btn-press px-6 py-3 rounded-xl bg-slate-100 text-slate-800 text-sm font-bold">
            กลับไปหน้าโปรไฟล์
          </button>
        </div>
      </div>

      <div v-else>
        <div class="mb-6">
          <span class="inline-block text-xs font-bold text-teal-700 bg-teal-50 border border-teal-200 px-3 py-1 rounded-full mb-2">
            Lender Partner Registration
          </span>
          <h1 class="text-2xl md:text-3xl font-display font-bold text-brand-900">ลงทะเบียนเป็นผู้ให้เช่าสินค้า</h1>
          <p class="text-sm text-slate-600 mt-1">กรอกข้อมูลร้านค้า เอกสารยืนยันตัวตน และบัญชีรับเงินเพื่อเปิดสิทธิ์หลังบ้านผู้ให้เช่า</p>
        </div>

        <form @submit.prevent="handleSubmit" class="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 md:p-8 space-y-8">
          <!-- Section 1 -->
          <section class="space-y-4">
            <h2 class="font-display font-bold text-lg text-brand-900 border-b border-slate-100 pb-2">1. ข้อมูลผู้สมัคร</h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">ชื่อจริง *</label>
                <input v-model="form.firstName" required type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-teal-600" />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">นามสกุล *</label>
                <input v-model="form.lastName" required type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-teal-600" />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">เบอร์โทรศัพท์ *</label>
                <input v-model="form.phone" required type="tel" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-teal-600" />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">อีเมลติดต่อ *</label>
                <input v-model="form.email" required type="email" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-teal-600" />
              </div>
            </div>
          </section>

          <!-- Section 2 -->
          <section class="space-y-4">
            <h2 class="font-display font-bold text-lg text-brand-900 border-b border-slate-100 pb-2">2. ข้อมูลร้านค้า</h2>
            <div class="grid grid-cols-2 gap-3">
              <label :class="['p-3.5 rounded-xl border text-sm font-semibold cursor-pointer flex items-center gap-2', form.storeType === 'individual' ? 'border-teal-600 bg-teal-50/50' : 'border-slate-200 bg-slate-50']">
                <input type="radio" v-model="form.storeType" value="individual" class="accent-teal-600" />
                บุคคลธรรมดา
              </label>
              <label :class="['p-3.5 rounded-xl border text-sm font-semibold cursor-pointer flex items-center gap-2', form.storeType === 'corporate' ? 'border-teal-600 bg-teal-50/50' : 'border-slate-200 bg-slate-50']">
                <input type="radio" v-model="form.storeType" value="corporate" class="accent-teal-600" />
                นิติบุคคล / บริษัท
              </label>
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">ชื่อร้านค้า *</label>
              <input v-model="form.storeName" required type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-teal-600" placeholder="เช่น BKK Gear Rental" />
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">ที่อยู่จุดรับ-ส่งสินค้า *</label>
              <textarea v-model="form.address" required rows="2" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-teal-600 resize-none"></textarea>
            </div>
          </section>

          <!-- Section 3 -->
          <section class="space-y-4">
            <h2 class="font-display font-bold text-lg text-brand-900 border-b border-slate-100 pb-2">3. ยืนยันตัวตน (KYC) & บัญชีรับเงิน</h2>
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">เลขบัตรประจำตัวประชาชน 13 หลัก *</label>
              <input v-model="form.idCard" required maxlength="13" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-mono outline-none focus:border-teal-600" placeholder="1100012345678" />
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div
                v-for="doc in [
                  { field: 'idCardFront', label: 'บัตร ปชช. (หน้า)*', sample: 'id_front' },
                  { field: 'selfie', label: 'เซลฟี่คู่บัตร*', sample: 'selfie' },
                  { field: 'bookBank', label: 'หน้าสมุดบัญชี*', sample: 'bookbank' },
                ]"
                :key="doc.field"
                class="p-3.5 rounded-xl border-2 border-dashed"
                :class="form[doc.field] ? 'border-teal-500 bg-teal-50/40' : 'border-slate-200 bg-slate-50'"
              >
                <p class="text-xs font-bold text-slate-800 mb-1">{{ doc.label }}</p>
                <p v-if="form[doc.field]" class="text-[11px] text-teal-700 font-semibold truncate mb-2">{{ form[doc.field] }}</p>
                <div class="flex flex-wrap gap-1.5">
                  <label class="cursor-pointer px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-[11px] font-semibold">
                    เลือกไฟล์
                    <input type="file" accept="image/*" class="hidden" @change="onFile(doc.field, $event)" />
                  </label>
                  <button type="button" @click="useSample(doc.field, doc.sample)" class="px-2.5 py-1 rounded-lg bg-slate-200 text-[11px] font-semibold">
                    ไฟล์ทดสอบ
                  </button>
                </div>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">ธนาคาร</label>
                <select v-model="form.bankName" class="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm">
                  <option value="kbank">กสิกรไทย (KBank)</option>
                  <option value="scb">ไทยพาณิชย์ (SCB)</option>
                  <option value="bbl">กรุงเทพ (BBL)</option>
                  <option value="ktb">กรุงไทย (KTB)</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">ชื่อบัญชี *</label>
                <input v-model="form.bankAccountName" required type="text" class="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm" />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">เลขที่บัญชี *</label>
                <input v-model="form.bankAccountNo" required type="text" class="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-mono" placeholder="012-3-45678-9" />
              </div>
            </div>
          </section>

          <label class="flex items-start gap-2.5 p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 cursor-pointer">
            <input v-model="form.instantApprove" type="checkbox" class="mt-0.5 w-4 h-4 accent-teal-600" />
            <span><strong class="text-slate-800">อนุมัติทันที (โหมดทดสอบ)</strong> — หากไม่ติ๊ก ใบสมัครจะถูกส่งเข้าคิวอนุมัติในหน้า Admin Dashboard</span>
          </label>

          <label class="flex items-start gap-2.5 p-4 rounded-xl bg-teal-50/50 border border-teal-200 text-xs sm:text-sm text-slate-700 cursor-pointer">
            <input v-model="form.acceptTerms" type="checkbox" class="mt-0.5 w-4 h-4 accent-teal-600" />
            <span>
              ข้าพเจ้ายอมรับ
              <RouterLink to="/policy?tab=terms" class="text-teal-700 font-bold underline">ข้อกำหนดผู้ให้เช่า</RouterLink>
              และ
              <RouterLink to="/policy?tab=rental" class="text-teal-700 font-bold underline">นโยบายการเช่าและ Escrow</RouterLink>
            </span>
          </label>

          <button type="submit" :disabled="isSubmitting" class="btn-press w-full py-3.5 rounded-xl bg-brand-900 hover:bg-brand-800 text-white font-bold text-sm">
            {{ isSubmitting ? 'กำลังส่งใบสมัคร...' : 'ส่งใบสมัครเพื่อเปิดร้านค้า' }}
          </button>
        </form>
      </div>
    </div>
  </div>
</template>