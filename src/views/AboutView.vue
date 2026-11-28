<script setup>
import { RouterLink } from 'vue-router'
</script>

<template>
  <div class="bg-slate-50 min-h-screen py-10 px-4 sm:px-6">
    <div class="max-w-4xl mx-auto space-y-8">
      <section class="bg-white rounded-2xl border border-slate-200 p-7 md:p-10 shadow-sm">
        <span class="inline-block text-xs font-bold text-teal-700 bg-teal-50 border border-teal-200 px-3 py-1 rounded-full mb-3">
          About RentAll Project
        </span>
        <h1 class="text-3xl font-display font-bold text-brand-900 mb-3">เกี่ยวกับแพลตฟอร์ม RentAll (PWA)</h1>
        <p class="text-sm sm:text-base text-slate-600 leading-relaxed">
          <strong>RentAll</strong> คือเว็บแอปพลิเคชันแบบ Progressive Web App (PWA) ที่พัฒนาขึ้นสำหรับโครงงานจบการศึกษา เพื่อเป็นแพลตฟอร์มกลางในการเช่ายืมสินค้าทุกประเภทอย่างเป็นระบบ ใช้งานง่ายทั้งบนมือถือและคอมพิวเตอร์ และออกแบบสถาปัตยกรรมให้สามารถต่อยอดสู่การใช้งานจริงได้
        </p>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mt-7">
          <div class="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <h2 class="font-bold text-brand-900 text-sm mb-1">1. ผู้ใช้งาน / ผู้เช่า (User)</h2>
            <p class="text-xs text-slate-600 leading-relaxed">ค้นหาสินค้า สมัครยืนยันตัวตนผู้เช่า (KYC) ด้วยตนเอง ทำสัญญาเช่าดิจิทัล แชทกับร้านค้า และรีวิวหลังคืนสินค้า</p>
          </div>
          <div class="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <h2 class="font-bold text-teal-800 text-sm mb-1">2. ผู้ให้เช่า / ร้านค้า (Lender)</h2>
            <p class="text-xs text-slate-600 leading-relaxed">ลงทะเบียนเปิดร้าน เพิ่ม/แก้ไข/ซ่อนสินค้า ตั้งราคารายชั่วโมง-รายวัน-รายเดือน และอัปเดตสถานะรับคืนสินค้า</p>
          </div>
          <div class="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <h2 class="font-bold text-rose-700 text-sm mb-1">3. ผู้ดูแลระบบ (Admin)</h2>
            <p class="text-xs text-slate-600 leading-relaxed">อนุมัติคำขอยืนยันตัวตนผู้เช่าและร้านค้า จัดการสิทธิ์ผู้ใช้ ควบคุมสินค้า และตรวจสอบบันทึกธุรกรรมทั้งหมด</p>
          </div>
        </div>

        <div class="flex flex-wrap gap-3 mt-8">
          <RouterLink to="/search" class="btn-press px-5 py-2.5 rounded-xl bg-brand-900 text-white text-sm font-bold">
            เริ่มค้นหาสินค้า
          </RouterLink>
          <RouterLink to="/policy" class="btn-press px-5 py-2.5 rounded-xl bg-slate-100 text-slate-800 text-sm font-bold">
            อ่านนโยบายเว็บไซต์
          </RouterLink>
        </div>
      </section>
    </div>
  </div>
</template>