<script setup>
import { ref } from 'vue'
import { RouterLink } from 'vue-router'

const openIndex = ref(0)

const faqs = [
  {
    q: 'ผู้ใช้งานทั่วไปต้องทำอย่างไรจึงจะเช่าสินค้าได้?',
    a: 'สมัครสมาชิกฟรีด้วยอีเมล จากนั้นเข้าไปที่หน้า "ยืนยันตัวตนผู้เช่า (KYC)" กรอกข้อมูลติดต่อ เลขบัตรประชาชน 13 หลัก และแนบเอกสารยืนยันตัวตน เมื่อได้รับการอนุมัติแล้วสามารถเช่าสินค้าทุกประเภทได้ทันที',
  },
  {
    q: 'ต้องการนำสินค้าของตัวเองมาปล่อยเช่าต้องทำอย่างไร?',
    a: 'เข้าไปที่เมนู "สมัครเป็นผู้ให้เช่า" กรอกข้อมูลร้านค้า เอกสารยืนยันตัวตน และบัญชีธนาคารสำหรับรับเงินค่าเช่า เมื่อได้รับอนุมัติจะมีเมนู "หลังบ้านร้านค้า" สำหรับเพิ่มและจัดการสินค้า',
  },
  {
    q: 'ระบบการชำระเงินและเงินมัดจำปลอดภัยอย่างไร?',
    a: 'RentAll ใช้ระบบดูแลเงินค่าเช่าส่วนกลาง (Escrow) โดยเงินจะถูกพักไว้จนกว่าผู้เช่าจะได้รับสินค้าในสภาพเรียบร้อย และคืนเงินมัดจำเมื่อส่งคืนสินค้าครบสมบูรณ์ตามนโยบายเว็บไซต์',
  },
  {
    q: 'กรณีคืนสินค้าล่าช้าหรือสินค้าชำรุดมีขั้นตอนอย่างไร?',
    a: 'สามารถตรวจสอบรายละเอียดค่าปรับและเงื่อนไขความคุ้มครองได้ในหน้านโยบายการเช่าและคืนสินค้า หรือติดต่อศูนย์ช่วยเหลือเพื่อประสานงานกับผู้ดูแลระบบ',
  },
]
</script>

<template>
  <div class="bg-slate-50 min-h-screen py-10 px-4 sm:px-6">
    <div class="max-w-3xl mx-auto space-y-8">
      <div>
        <span class="inline-block text-xs font-bold text-teal-700 bg-teal-50 border border-teal-200 px-3 py-1 rounded-full mb-2">
          Help Center
        </span>
        <h1 class="text-3xl font-display font-bold text-brand-900">ศูนย์ช่วยเหลือและคำถามที่พบบ่อย</h1>
        <p class="text-sm text-slate-600 mt-1">รวมคำตอบสำหรับการใช้งานระบบเช่ายืม การยืนยันตัวตน และการจัดการร้านค้า</p>
      </div>

      <div class="space-y-3">
        <div v-for="(item, idx) in faqs" :key="idx" class="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <button
            @click="openIndex = openIndex === idx ? -1 : idx"
            class="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-bold text-slate-900 text-sm sm:text-base"
          >
            <span>{{ item.q }}</span>
            <span class="text-teal-700 font-bold">{{ openIndex === idx ? '−' : '+' }}</span>
          </button>
          <div v-if="openIndex === idx" class="px-5 pb-4 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
            {{ item.a }}
          </div>
        </div>
      </div>

      <div class="bg-brand-900 text-white rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 class="font-display font-bold text-lg">ต้องการอ่านนโยบายและข้อกำหนดฉบับเต็ม?</h2>
          <p class="text-xs sm:text-sm text-slate-300 mt-0.5">ดูเงื่อนไขการใช้งาน นโยบาย PDPA และกติกาการเช่ายืมทั้งหมด</p>
        </div>
        <RouterLink to="/policy" class="btn-press px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold whitespace-nowrap text-center">
          ไปที่หน้านโยบายเว็บไซต์
        </RouterLink>
      </div>
    </div>
  </div>
</template>