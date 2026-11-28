<script setup>
import { RouterLink } from 'vue-router'
</script>

<template>
  <footer class="bg-brand-950 text-slate-300 border-t border-slate-800 mt-auto">
    <div class="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-14">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-10 border-b border-slate-800/80">
        <div>
          <RouterLink to="/" class="inline-flex items-center gap-2.5 text-white font-display font-bold text-2xl tracking-tight mb-4">
            <span class="w-9 h-9 rounded-xl bg-teal-600 text-white flex items-center justify-center text-lg font-extrabold">R</span>
            RentAll
          </RouterLink>
          <p class="text-sm text-slate-400 leading-relaxed mb-4">
            แพลตฟอร์มเช่ายืมสินค้าทุกประเภทแบบครบวงจร พร้อมระบบยืนยันตัวตนผู้เช่า สัญญาเช่าดิจิทัล และระบบจัดการหลังบ้านแยกบทบาทอย่างชัดเจน
          </p>
          <span class="inline-flex items-center gap-1.5 text-xs font-medium text-teal-400 bg-teal-950/60 border border-teal-800/60 px-3 py-1 rounded-full">
            <span class="w-1.5 h-1.5 rounded-full bg-teal-400"></span>
            รองรับการใช้งานแบบ PWA
          </span>
        </div>

        <div>
          <h3 class="text-white font-semibold text-sm uppercase tracking-wider mb-4">บริการเช่ายืม</h3>
          <ul class="space-y-2.5 text-sm">
            <li><RouterLink to="/search" class="text-slate-400 hover:text-white transition">ค้นหาสินค้าทั้งหมด</RouterLink></li>
            <li><RouterLink to="/verify" class="text-slate-400 hover:text-white transition">ยืนยันตัวตนผู้เช่า (KYC)</RouterLink></li>
            <li><RouterLink to="/lender/register" class="text-slate-400 hover:text-white transition">สมัครเป็นผู้ให้เช่า / เปิดร้าน</RouterLink></li>
            <li><RouterLink to="/contract" class="text-slate-400 hover:text-white transition">ติดตามสัญญาเช่าของฉัน</RouterLink></li>
          </ul>
        </div>

        <div>
          <h3 class="text-white font-semibold text-sm uppercase tracking-wider mb-4">นโยบายและข้อกำหนด</h3>
          <ul class="space-y-2.5 text-sm">
            <li><RouterLink to="/policy?tab=terms" class="text-slate-400 hover:text-white transition">ข้อกำหนดและเงื่อนไขการใช้งาน</RouterLink></li>
            <li><RouterLink to="/policy?tab=privacy" class="text-slate-400 hover:text-white transition">นโยบายความเป็นส่วนตัว (PDPA)</RouterLink></li>
            <li><RouterLink to="/policy?tab=rental" class="text-slate-400 hover:text-white transition">นโยบายการเช่า มัดจำ และการคืนสินค้า</RouterLink></li>
            <li><RouterLink to="/policy?tab=safety" class="text-slate-400 hover:text-white transition">มาตรฐานความปลอดภัยและการยืนยันตัวตน</RouterLink></li>
          </ul>
        </div>

        <div>
          <h3 class="text-white font-semibold text-sm uppercase tracking-wider mb-4">ติดต่อและช่วยเหลือ</h3>
          <ul class="space-y-2.5 text-sm text-slate-400">
            <li><RouterLink to="/help" class="hover:text-white transition">ศูนย์ช่วยเหลือและคำถามที่พบบ่อย</RouterLink></li>
            <li><RouterLink to="/about" class="hover:text-white transition">เกี่ยวกับโครงงาน RentAll</RouterLink></li>
            <li class="pt-1 text-slate-300">อีเมล: support@rentall.th</li>
            <li class="text-slate-400">เวลาทำการ: จันทร์–อาทิตย์ 09:00–20:00 น.</li>
          </ul>
        </div>
      </div>

      <div class="pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-slate-500">
        <p>© 2026 RentAll — โครงงานระบบแพลตฟอร์มเช่ายืมสินค้าทุกประเภท (PWA)</p>
        <div class="flex items-center gap-4">
          <RouterLink to="/policy?tab=terms" class="hover:text-slate-300 transition">เงื่อนไขการใช้งาน</RouterLink>
          <RouterLink to="/policy?tab=privacy" class="hover:text-slate-300 transition">ความเป็นส่วนตัว</RouterLink>
          <RouterLink to="/policy?tab=rental" class="hover:text-slate-300 transition">นโยบายการเช่า</RouterLink>
        </div>
      </div>
    </div>
  </footer>
</template>
