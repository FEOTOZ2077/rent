<script setup>
import { reactive, ref, onMounted } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { useAuth } from '@/composables/useAuth'
import { useToast } from '@/composables/useToast'

const router = useRouter()
const { user, submitRenterKyc, syncCurrentUser } = useAuth()
const toast = useToast()

const isSubmitting = ref(false)
const submittedResult = ref(null)

const form = reactive({
  firstName: '',
  lastName: '',
  phone: '',
  address: '',
  idCard: '',
  idCardFrontName: '',
  selfieName: '',
  acceptPolicy: false,
  instantApprove: false,
})

onMounted(() => {
  syncCurrentUser()
  form.firstName = user.firstName || ''
  form.lastName = user.lastName || ''
  form.phone = user.phone || ''
  form.address = user.address || ''
})

const onFileSelect = (field, event) => {
  const file = event.target.files?.[0]
  if (file) form[field] = file.name
}

const useSampleDoc = (field, label) => {
  form[field] = `${label}_sample.jpg`
}

const handleSubmit = async () => {
  const cleanId = form.idCard.replace(/\D/g, '')
  if (cleanId.length !== 13) {
    toast.error('กรุณากรอกเลขบัตรประจำตัวประชาชนให้ครบ 13 หลัก')
    return
  }
  if (!form.idCardFrontName || !form.selfieName) {
    toast.error('กรุณาแนบภาพบัตรประชาชนและภาพถ่ายคู่บัตรประชาชนให้ครบถ้วน')
    return
  }
  if (!form.acceptPolicy) {
    toast.error('กรุณายอมรับนโยบายเว็บไซต์และเงื่อนไขการเช่ายืมก่อนส่งคำขอ')
    return
  }

  isSubmitting.value = true
  try {
    const res = await submitRenterKyc({
      firstName: form.firstName,
      lastName: form.lastName,
      phone: form.phone,
      address: form.address,
      idCard: cleanId,
      documents: [`บัตรประชาชน: ${form.idCardFrontName}`, `เซลฟี่คู่บัตร: ${form.selfieName}`],
      instantApprove: form.instantApprove,
    })
    submittedResult.value = res
    toast.success(
      form.instantApprove
        ? 'ยืนยันตัวตนผู้เช่าสำเร็จแล้ว! คุณสามารถเช่าสินค้าได้ทันที'
        : 'ส่งเอกสารยืนยันตัวตนเรียบร้อยแล้ว รอผู้ดูแลระบบตรวจสอบ'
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
      <!-- Already Verified Banner -->
      <div
        v-if="user.kycStatus === 'verified' && !submittedResult"
        class="bg-white rounded-2xl border border-emerald-200 shadow-sm p-8 text-center"
      >
        <div class="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4">
          <svg class="w-8 h-8" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h1 class="text-2xl font-display font-bold text-slate-900">บัญชีของคุณยืนยันตัวตนผู้เช่าเรียบร้อยแล้ว</h1>
        <p class="text-sm text-slate-600 mt-2 mb-6">
          คุณสามารถจองและทำสัญญาเช่าสินค้าทุกประเภทบน RentAll ได้ทันที (เลขบัตรลงท้ายด้วย {{ user.idCardLast4 || 'XXXX' }})
        </p>
        <div class="flex flex-wrap justify-center gap-3">
          <RouterLink to="/search" class="btn-press px-6 py-3 rounded-xl bg-brand-900 text-white text-sm font-semibold">
            เลือกเช่าสินค้าเลย
          </RouterLink>
          <RouterLink to="/profile" class="btn-press px-6 py-3 rounded-xl bg-slate-100 text-slate-700 text-sm font-semibold">
            กลับไปหน้าโปรไฟล์
          </RouterLink>
        </div>
      </div>

      <!-- Submitted Confirmation -->
      <div
        v-else-if="submittedResult"
        class="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center"
      >
        <div class="w-16 h-16 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center mx-auto mb-4">
          <svg class="w-8 h-8" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h1 class="text-2xl font-display font-bold text-slate-900">
          {{ submittedResult.status === 'approved' ? 'ยืนยันตัวตนสำเร็จ!' : 'ส่งคำขอยืนยันตัวตนเรียบร้อยแล้ว' }}
        </h1>
        <p class="text-sm text-slate-600 mt-2 mb-6">
          {{
            submittedResult.status === 'approved'
              ? 'บัญชีของคุณได้รับการรับรองเป็นผู้เช่าที่ยืนยันตัวตนแล้ว สามารถเช่าสินค้าได้ทุกหมวดหมู่ทันที'
              : 'คำขอของคุณถูกส่งไปยังหลังบ้านแอดมินเรียบร้อยแล้ว คุณสามารถสลับไปบัญชี Admin เพื่อทดลองกดอนุมัติได้ทันที'
          }}
        </p>
        <div class="flex flex-wrap justify-center gap-3">
          <button @click="router.push('/search')" class="btn-press px-6 py-3 rounded-xl bg-brand-900 text-white text-sm font-semibold">
            ไปหน้าค้นหาสินค้า
          </button>
          <button @click="router.push('/profile')" class="btn-press px-6 py-3 rounded-xl bg-slate-100 text-slate-700 text-sm font-semibold">
            ดูสถานะที่โปรไฟล์
          </button>
        </div>
      </div>

      <!-- Verification Form -->
      <div v-else>
        <div class="mb-6">
          <span class="inline-block text-xs font-bold text-teal-700 bg-teal-50 border border-teal-200 px-3 py-1 rounded-full mb-2">
            Renter Identity Verification (KYC)
          </span>
          <h1 class="text-2xl md:text-3xl font-display font-bold text-brand-900">
            ยืนยันตัวตนเพื่อสมัครเป็นผู้เช่าสินค้า
          </h1>
          <p class="text-sm text-slate-600 mt-1.5">
            กรอกข้อมูลส่วนตัวและแนบเอกสารยืนยันตัวตนเพื่อความปลอดภัยของคู่สัญญาเช่ายืม ข้อมูลของคุณได้รับการคุ้มครองตามนโยบาย PDPA
          </p>
        </div>

        <div
          v-if="user.kycStatus === 'pending'"
          class="mb-6 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm font-medium"
        >
          สถานะปัจจุบัน: <strong>อยู่ระหว่างรอผู้ดูแลระบบตรวจสอบ</strong> — คุณสามารถส่งข้อมูลใหม่ด้านล่างได้หากต้องการแก้ไข
        </div>

        <form @submit.prevent="handleSubmit" class="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 md:p-8 space-y-6">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1.5">ชื่อจริง *</label>
              <input v-model="form.firstName" type="text" required class="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-teal-600 text-sm outline-none" placeholder="ระบุชื่อจริงตามบัตรประชาชน" />
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1.5">นามสกุล *</label>
              <input v-model="form.lastName" type="text" required class="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-teal-600 text-sm outline-none" placeholder="ระบุนามสกุล" />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1.5">เบอร์โทรศัพท์มือถือ *</label>
              <input v-model="form.phone" type="tel" required class="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-teal-600 text-sm outline-none" placeholder="08X-XXX-XXXX" />
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1.5">เลขบัตรประจำตัวประชาชน 13 หลัก *</label>
              <input v-model="form.idCard" type="text" maxlength="13" required class="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-teal-600 text-sm font-mono tracking-wider outline-none" placeholder="1100012345678" />
            </div>
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1.5">ที่อยู่ปัจจุบันสำหรับรับ-ส่งสินค้า *</label>
            <textarea v-model="form.address" rows="3" required class="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-teal-600 text-sm outline-none resize-none" placeholder="บ้านเลขที่ ถนน แขวง/ตำบล เขต/อำเภอ จังหวัด รหัสไปรษณีย์"></textarea>
          </div>

          <!-- Document Uploads -->
          <div>
            <h2 class="text-sm font-bold text-slate-900 mb-3">เอกสารยืนยันตัวตน *</h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="p-4 rounded-xl border-2 border-dashed" :class="form.idCardFrontName ? 'border-teal-500 bg-teal-50/40' : 'border-slate-200 bg-slate-50'">
                <p class="text-xs font-bold text-slate-800 mb-1">1. รูปถ่ายบัตรประชาชน (ด้านหน้า)</p>
                <p v-if="form.idCardFrontName" class="text-xs text-teal-700 font-semibold mb-2 truncate">แนบแล้ว: {{ form.idCardFrontName }}</p>
                <p v-else class="text-xs text-slate-500 mb-2">รองรับไฟล์ JPG, PNG</p>
                <div class="flex flex-wrap gap-2">
                  <label class="btn-press cursor-pointer px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                    เลือกไฟล์
                    <input type="file" accept="image/*" class="hidden" @change="onFileSelect('idCardFrontName', $event)" />
                  </label>
                  <button type="button" @click="useSampleDoc('idCardFrontName', 'id_card_front')" class="px-3 py-1.5 rounded-lg bg-slate-200/70 text-xs font-semibold text-slate-700 hover:bg-slate-200">
                    ใช้ไฟล์ทดสอบ
                  </button>
                </div>
              </div>

              <div class="p-4 rounded-xl border-2 border-dashed" :class="form.selfieName ? 'border-teal-500 bg-teal-50/40' : 'border-slate-200 bg-slate-50'">
                <p class="text-xs font-bold text-slate-800 mb-1">2. รูปถ่ายคู่กับบัตรประชาชน</p>
                <p v-if="form.selfieName" class="text-xs text-teal-700 font-semibold mb-2 truncate">แนบแล้ว: {{ form.selfieName }}</p>
                <p v-else class="text-xs text-slate-500 mb-2">เห็นใบหน้าและบัตรชัดเจน</p>
                <div class="flex flex-wrap gap-2">
                  <label class="btn-press cursor-pointer px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                    เลือกไฟล์
                    <input type="file" accept="image/*" class="hidden" @change="onFileSelect('selfieName', $event)" />
                  </label>
                  <button type="button" @click="useSampleDoc('selfieName', 'selfie_kyc')" class="px-3 py-1.5 rounded-lg bg-slate-200/70 text-xs font-semibold text-slate-700 hover:bg-slate-200">
                    ใช้ไฟล์ทดสอบ
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Demo Mode Option -->
          <label class="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
            <input v-model="form.instantApprove" type="checkbox" class="mt-0.5 w-4 h-4 accent-teal-600 rounded" />
            <span class="text-xs text-slate-600 leading-relaxed">
              <strong class="text-slate-800">อนุมัติทันที (โหมดทดสอบโครงงาน)</strong> — หากไม่ติ๊ก คำขอจะถูกส่งเข้าคิวรอตรวจสอบในหน้าหลังบ้านแอดมิน (Admin Dashboard)
            </span>
          </label>

          <!-- Policy Agreement -->
          <label class="flex items-start gap-3 p-4 rounded-xl bg-teal-50/50 border border-teal-200 cursor-pointer">
            <input v-model="form.acceptPolicy" type="checkbox" class="mt-0.5 w-4 h-4 accent-teal-600 rounded" />
            <span class="text-xs sm:text-sm text-slate-700 leading-relaxed">
              ข้าพเจ้ายืนยันว่าข้อมูลข้างต้นเป็นความจริง และยอมรับ
              <RouterLink to="/policy?tab=terms" class="text-teal-700 font-bold underline">ข้อกำหนดการใช้งาน</RouterLink>,
              <RouterLink to="/policy?tab=privacy" class="text-teal-700 font-bold underline">นโยบายความเป็นส่วนตัว (PDPA)</RouterLink>
              และ
              <RouterLink to="/policy?tab=rental" class="text-teal-700 font-bold underline">นโยบายการเช่ายืมสินค้า</RouterLink>
            </span>
          </label>

          <button
            type="submit"
            :disabled="isSubmitting"
            class="btn-press w-full py-3.5 rounded-xl bg-brand-900 hover:bg-brand-800 text-white font-bold text-sm sm:text-base shadow-sm disabled:opacity-60"
          >
            {{ isSubmitting ? 'กำลังส่งข้อมูลยืนยันตัวตน...' : 'ส่งข้อมูลยืนยันตัวตนผู้เช่า' }}
          </button>
        </form>
      </div>
    </div>
  </div>
</template>
