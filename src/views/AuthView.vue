<script setup>
import { reactive, ref } from 'vue'
import { useRouter, useRoute, RouterLink } from 'vue-router'
import { useAuth } from '@/composables/useAuth'
import { useToast } from '@/composables/useToast'

const router = useRouter()
const route = useRoute()
const { login, loginAsDemo, registerUser, loginWithProvider } = useAuth()
const toast = useToast()

const isLogin = ref(true)
const isForgotPassword = ref(false)
const isLoading = ref(false)
const errorMessage = ref('')

const form = reactive({
  identifier: '',
  username: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
  firstName: '',
  lastName: '',
  acceptPolicy: true,
})

const resetEmail = ref('')

const goAfterLogin = (role) => {
  const redirect = route.query.redirect
  if (typeof redirect === 'string' && redirect.startsWith('/')) {
    return router.push(redirect)
  }
  if (role === 'admin') return router.push('/admin/dashboard')
  if (role === 'lender') return router.push('/lender/dashboard')
  return router.push('/')
}

const handleDemoLogin = async (preset, label) => {
  errorMessage.value = ''
  isLoading.value = true
  try {
    const { user } = await loginAsDemo(preset)
    toast.success(`เข้าสู่ระบบทดสอบสำเร็จ (${label})`)
    goAfterLogin(user.role)
  } catch (err) {
    errorMessage.value = err.message
    toast.error(err.message)
  } finally {
    isLoading.value = false
  }
}

const handleSocialLogin = async (provider) => {
  errorMessage.value = ''
  isLoading.value = true
  try {
    const { user } = await loginWithProvider(provider)
    toast.success(`เข้าสู่ระบบด้วย ${provider === 'google' ? 'Google' : 'Facebook'} เรียบร้อยแล้ว`)
    goAfterLogin(user.role)
  } catch (err) {
    errorMessage.value = err.message
    toast.error(err.message)
  } finally {
    isLoading.value = false
  }
}

const handleSubmit = async () => {
  errorMessage.value = ''
  isLoading.value = true
  try {
    if (isForgotPassword.value) {
      toast.success(`ส่งลิงก์รีเซ็ตรหัสผ่านไปที่ ${resetEmail.value} เรียบร้อยแล้ว`)
      isForgotPassword.value = false
      isLogin.value = true
      resetEmail.value = ''
      return
    }

    if (isLogin.value) {
      const { user } = await login({ identifier: form.identifier, password: form.password })
      toast.success(`ยินดีต้อนรับกลับมา คุณ${user.first_name || user.username}`)
      goAfterLogin(user.role)
    } else {
      if (form.password !== form.confirmPassword) {
        throw new Error('รหัสผ่านและการยืนยันรหัสผ่านไม่ตรงกัน')
      }
      if (!form.acceptPolicy) {
        throw new Error('กรุณายอมรับข้อกำหนดการใช้งานและนโยบายความเป็นส่วนตัว')
      }
      await registerUser({
        username: form.username,
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        phone: form.phone,
        password: form.password,
      })
      toast.success('สมัครสมาชิกสำเร็จ! แนะนำให้ยืนยันตัวตนผู้เช่าเพื่อเริ่มเช่าสินค้า')
      router.push('/verify')
    }
  } catch (err) {
    errorMessage.value = err.message
    toast.error(err.message)
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="w-full min-h-[calc(100vh-112px)] grid grid-cols-1 lg:grid-cols-2 bg-white">
    <!-- Left Visual Column -->
    <div class="relative hidden lg:flex flex-col justify-between p-14 bg-brand-950 text-white overflow-hidden">
      <img
        src="https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&q=80&w=1200"
        alt="อุปกรณ์ถ่ายภาพคุณภาพสูงบน RentAll"
        class="absolute inset-0 w-full h-full object-cover opacity-30"
      />
      <div class="absolute inset-0 bg-gradient-to-t from-brand-950 via-brand-950/75 to-brand-900/50"></div>

      <div class="relative z-10">
        <span class="inline-flex items-center gap-2.5 text-2xl font-display font-bold tracking-tight">
          <span class="w-9 h-9 rounded-xl bg-teal-600 text-white flex items-center justify-center text-lg">R</span>
          RentAll
        </span>
      </div>

      <div class="relative z-10 space-y-5 max-w-lg">
        <span class="inline-block px-3.5 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-semibold text-teal-200">
          แพลตฟอร์มเช่ายืมสินค้าทุกประเภท (PWA)
        </span>
        <h2 class="text-4xl font-display font-bold leading-snug">
          เช่าสิ่งของที่ต้องการ<br />
          อย่างมั่นใจในทุกสัญญา
        </h2>
        <p class="text-slate-300 text-sm leading-relaxed">
          รองรับการแยกบทบาทชัดเจน ทั้งผู้เช่าที่ยืนยันตัวตนด้วยตนเอง ร้านค้าผู้ให้เช่า และผู้ดูแลระบบหลังบ้าน พร้อมสัญญาเช่าดิจิทัล
        </p>

        <div class="grid grid-cols-3 gap-3 pt-2 text-xs">
          <div class="p-3 rounded-xl bg-white/10 border border-white/15">
            <p class="font-bold text-white">ผู้เช่า (Renter)</p>
            <p class="text-slate-300 mt-0.5">สมัครและยืนยัน KYC เอง</p>
          </div>
          <div class="p-3 rounded-xl bg-white/10 border border-white/15">
            <p class="font-bold text-white">ผู้ให้เช่า (Lender)</p>
            <p class="text-slate-300 mt-0.5">จัดการสินค้าและออเดอร์</p>
          </div>
          <div class="p-3 rounded-xl bg-white/10 border border-white/15">
            <p class="font-bold text-white">แอดมิน (Admin)</p>
            <p class="text-slate-300 mt-0.5">อนุมัติ KYC และดูแลระบบ</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Right Auth Form Column -->
    <div class="p-6 sm:p-10 lg:p-14 flex flex-col justify-center w-full max-w-xl mx-auto">
      <!-- Forgot Password View -->
      <template v-if="isForgotPassword">
        <div class="mb-6">
          <h1 class="text-2xl sm:text-3xl font-display font-bold text-brand-900">รีเซ็ตรหัสผ่าน</h1>
          <p class="text-sm text-slate-600 mt-1">กรอกอีเมลที่ใช้สมัครสมาชิกเพื่อรับลิงก์ตั้งรหัสผ่านใหม่</p>
        </div>

        <form @submit.prevent="handleSubmit" class="space-y-4">
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1.5">อีเมล</label>
            <input v-model="resetEmail" type="email" required class="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-teal-600 text-sm outline-none" placeholder="your@email.com" />
          </div>
          <button type="submit" :disabled="isLoading" class="btn-press w-full py-3.5 rounded-xl bg-brand-900 hover:bg-brand-800 text-white font-bold text-sm">
            ส่งลิงก์รีเซ็ตรหัสผ่าน
          </button>
          <button type="button" @click="isForgotPassword = false" class="w-full text-center text-sm font-semibold text-slate-600 hover:text-brand-900 py-2">
            ← กลับไปหน้าเข้าสู่ระบบ
          </button>
        </form>
      </template>

      <!-- Login / Register View -->
      <template v-else>
        <div class="mb-6">
          <h1 class="text-2xl sm:text-3xl font-display font-bold text-brand-900">
            {{ isLogin ? 'เข้าสู่ระบบ RentAll' : 'สมัครสมาชิกใหม่' }}
          </h1>
          <p class="text-sm text-slate-600 mt-1">
            {{ isLogin ? 'เข้าใช้งานด้วยบัญชีของคุณ หรือเลือกบัญชีทดสอบแยกบทบาทด้านล่าง' : 'สร้างบัญชีผู้ใช้งานทั่วไป แล้วสามารถยืนยันตัวตนเพื่อเช่าสินค้าได้ทันที' }}
          </p>
        </div>

        <!-- Quick Demo Login Panel (All Roles) -->
        <div v-if="isLogin" class="mb-6 p-4 rounded-2xl bg-slate-50 border border-slate-200">
          <p class="text-xs font-bold text-slate-700 mb-2.5 flex items-center justify-between">
            <span>เข้าสู่ระบบด่วนสำหรับทดสอบทุกบทบาท</span>
            <span class="text-[11px] font-medium text-teal-700">1-Click Test</span>
          </p>
          <div class="grid grid-cols-2 gap-2">
            <button
              type="button"
              @click="handleDemoLogin('renter', 'ผู้เช่ายืนยันตัวตนแล้ว')"
              class="btn-press text-left px-3 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-teal-500 transition"
            >
              <span class="block text-xs font-bold text-brand-900">ผู้เช่า (Renter)</span>
              <span class="block text-[11px] text-slate-500">renter@rentall.th</span>
            </button>
            <button
              type="button"
              @click="handleDemoLogin('member', 'สมาชิกใหม่ยังไม่ยืนยัน KYC')"
              class="btn-press text-left px-3 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-amber-500 transition"
            >
              <span class="block text-xs font-bold text-slate-800">สมาชิกใหม่ (ทดสอบ KYC)</span>
              <span class="block text-[11px] text-slate-500">member@rentall.th</span>
            </button>
            <button
              type="button"
              @click="handleDemoLogin('lender', 'ผู้ให้เช่า / ร้านค้า')"
              class="btn-press text-left px-3 py-2.5 rounded-xl bg-white border border-teal-200 hover:border-teal-600 transition"
            >
              <span class="block text-xs font-bold text-teal-800">ผู้ให้เช่า (Lender)</span>
              <span class="block text-[11px] text-slate-500">lender@rentall.th</span>
            </button>
            <button
              type="button"
              @click="handleDemoLogin('admin', 'ผู้ดูแลระบบหลังบ้าน')"
              class="btn-press text-left px-3 py-2.5 rounded-xl bg-white border border-rose-200 hover:border-rose-500 transition"
            >
              <span class="block text-xs font-bold text-rose-700">แอดมิน (Admin)</span>
              <span class="block text-[11px] text-slate-500">admin@rentall.th</span>
            </button>
          </div>
        </div>

        <!-- Social Login Buttons -->
        <div class="grid grid-cols-2 gap-3 mb-5">
          <button
            type="button"
            @click="handleSocialLogin('google')"
            :disabled="isLoading"
            class="btn-press flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm"
          >
            <svg class="w-4 h-4" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.95H1.2v3.15C3.16 21.39 7.23 24 12 24z"/><path fill="#FBBC05" d="M5.28 14.25c-.25-.72-.39-1.5-.39-2.25s.14-1.53.39-2.25V6.6H1.2C.44 8.14 0 9.87 0 12s.44 3.86 1.2 5.4l4.08-3.15z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.23 0 3.16 2.61 1.2 6.6l4.08 3.15c.95-2.84 3.6-4.95 6.72-4.95z"/></svg>
            Google
          </button>
          <button
            type="button"
            @click="handleSocialLogin('facebook')"
            :disabled="isLoading"
            class="btn-press flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm"
          >
            <svg class="w-4 h-4 text-[#1877F2]" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
            Facebook
          </button>
        </div>

        <div class="relative flex items-center mb-5">
          <div class="flex-grow border-t border-slate-200"></div>
          <span class="px-3 text-xs font-medium text-slate-400">หรือกรอกอีเมล / ชื่อผู้ใช้</span>
          <div class="flex-grow border-t border-slate-200"></div>
        </div>

        <div v-if="errorMessage" class="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
          {{ errorMessage }}
        </div>

        <form @submit.prevent="handleSubmit" class="space-y-4">
          <template v-if="!isLogin">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">ชื่อจริง *</label>
                <input v-model="form.firstName" type="text" required class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-teal-600 text-sm outline-none" placeholder="ชื่อ" />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">นามสกุล *</label>
                <input v-model="form.lastName" type="text" required class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-teal-600 text-sm outline-none" placeholder="นามสกุล" />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">ชื่อผู้ใช้งาน (Username) *</label>
                <input v-model="form.username" type="text" required class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-teal-600 text-sm outline-none" placeholder="เช่น somchai99" />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">เบอร์โทรศัพท์</label>
                <input v-model="form.phone" type="tel" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-teal-600 text-sm outline-none" placeholder="08X-XXX-XXXX" />
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">อีเมล *</label>
              <input v-model="form.email" type="email" required class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-teal-600 text-sm outline-none" placeholder="your@email.com" />
            </div>
          </template>

          <template v-else>
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">อีเมล หรือ ชื่อผู้ใช้งาน</label>
              <input v-model="form.identifier" type="text" required class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-teal-600 text-sm outline-none" placeholder="เช่น renter@rentall.th หรือ somchai" />
            </div>
          </template>

          <div>
            <div class="flex justify-between items-center mb-1">
              <label class="block text-xs font-bold text-slate-700">รหัสผ่าน</label>
              <button v-if="isLogin" type="button" @click="isForgotPassword = true" class="text-xs font-semibold text-teal-700 hover:underline">
                ลืมรหัสผ่าน?
              </button>
            </div>
            <input v-model="form.password" type="password" required class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-teal-600 text-sm outline-none" placeholder="อย่างน้อย 6 ตัวอักษร" />
          </div>

          <div v-if="!isLogin">
            <label class="block text-xs font-bold text-slate-700 mb-1">ยืนยันรหัสผ่านอีกครั้ง</label>
            <input v-model="form.confirmPassword" type="password" required class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-teal-600 text-sm outline-none" placeholder="กรอกรหัสผ่านอีกครั้ง" />
          </div>

          <label v-if="!isLogin" class="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer pt-1">
            <input v-model="form.acceptPolicy" type="checkbox" class="mt-0.5 w-4 h-4 accent-teal-600 rounded" />
            <span>
              ข้าพเจ้ายอมรับ
              <RouterLink to="/policy?tab=terms" class="text-teal-700 font-bold underline">ข้อกำหนดการใช้งาน</RouterLink>
              และ
              <RouterLink to="/policy?tab=privacy" class="text-teal-700 font-bold underline">นโยบายความเป็นส่วนตัว</RouterLink>
            </span>
          </label>

          <button
            type="submit"
            :disabled="isLoading"
            class="btn-press w-full py-3.5 rounded-xl bg-brand-900 hover:bg-brand-800 text-white font-bold text-sm shadow-sm disabled:opacity-60"
          >
            {{ isLoading ? 'กำลังดำเนินการ...' : isLogin ? 'เข้าสู่ระบบ' : 'สมัครสมาชิกและไปยืนยันตัวตน' }}
          </button>
        </form>

        <p class="mt-6 text-center text-xs text-slate-600">
          {{ isLogin ? 'ยังไม่มีบัญชีผู้ใช้งาน?' : 'มีบัญชีอยู่แล้ว?' }}
          <button
            type="button"
            @click="isLogin = !isLogin; errorMessage = ''; form.password = ''; form.confirmPassword = ''"
            class="text-teal-700 font-bold hover:underline ml-1"
          >
            {{ isLogin ? 'สมัครสมาชิกใหม่' : 'เข้าสู่ระบบ' }}
          </button>
        </p>
      </template>
    </div>
  </div>
</template>