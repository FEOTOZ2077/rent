<script setup>
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const tabs = [
  { id: 'terms', label: 'ข้อกำหนดการใช้งาน' },
  { id: 'privacy', label: 'นโยบายความเป็นส่วนตัว (PDPA)' },
  { id: 'rental', label: 'นโยบายการเช่าและคืนสินค้า' },
  { id: 'safety', label: 'การยืนยันตัวตนและความปลอดภัย' },
]

const activeTab = ref(tabs.some((t) => t.id === route.query.tab) ? route.query.tab : 'terms')

watch(
  () => route.query.tab,
  (val) => {
    if (tabs.some((t) => t.id === val)) activeTab.value = val
  }
)

const selectTab = (id) => {
  activeTab.value = id
  router.replace({ path: '/policy', query: { tab: id } })
}
</script>

<template>
  <div class="bg-slate-50 min-h-screen py-10 md:py-14">
    <div class="max-w-4xl mx-auto px-4 sm:px-6">
      <div class="mb-8">
        <span class="inline-block text-xs font-bold uppercase tracking-wider text-teal-700 bg-teal-50 border border-teal-200 px-3 py-1 rounded-full mb-3">
          RentAll Governance & Policies
        </span>
        <h1 class="text-3xl md:text-4xl font-display font-bold text-brand-900 tracking-tight">
          นโยบายและข้อกำหนดการใช้งานเว็บไซต์
        </h1>
        <p class="text-slate-600 text-sm md:text-base mt-2">
          อัปเดตล่าสุด: 19 พฤศจิกายน 2569 • เพื่อให้การเช่ายืมสินค้าทุกประเภทเป็นไปอย่างโปร่งใสและปลอดภัยสำหรับทั้งผู้เช่าและผู้ให้เช่า
        </p>
      </div>

      <!-- Policy Tabs -->
      <div class="flex flex-wrap gap-2 mb-6" role="tablist">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          role="tab"
          :aria-selected="activeTab === tab.id"
          @click="selectTab(tab.id)"
          :class="[
            'btn-press px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition',
            activeTab === tab.id
              ? 'bg-brand-900 text-white border-brand-900 shadow-sm'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100',
          ]"
        >
          {{ tab.label }}
        </button>
      </div>

      <!-- Content Card -->
      <article class="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-6 text-slate-700 leading-relaxed">
        <!-- Tab 1: Terms -->
        <template v-if="activeTab === 'terms'">
          <h2 class="text-2xl font-display font-bold text-brand-900">1. ข้อกำหนดและเงื่อนไขการใช้งานแพลตฟอร์ม</h2>
          <p class="text-sm md:text-base">
            การใช้งานแพลตฟอร์ม <strong>RentAll</strong> ถือว่าผู้ใช้ยอมรับข้อกำหนดและเงื่อนไขทั้งหมดที่ระบุไว้ในเอกสารฉบับนี้ แพลตฟอร์มทำหน้าที่เป็นตัวกลางเชื่อมต่อระหว่าง <strong>ผู้เช่า (Renter)</strong> และ <strong>ผู้ให้เช่า (Lender)</strong> สำหรับสินค้าทุกประเภทที่ถูกต้องตามกฎหมาย
          </p>
          <div class="space-y-4 text-sm md:text-base">
            <div class="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <h3 class="font-bold text-slate-900 mb-1">1.1 คุณสมบัติและบทบาทผู้ใช้งาน</h3>
              <ul class="list-disc pl-5 space-y-1.5 text-slate-600">
                <li><strong>สมาชิกทั่วไป / ผู้เช่า (User / Renter):</strong> สามารถสมัครสมาชิกด้วยตนเอง และยืนยันตัวตน (KYC) เพื่อเปิดสิทธิ์การทำสัญญาเช่าสินค้าทุกประเภท</li>
                <li><strong>ผู้ให้เช่า / ร้านค้า (Lender):</strong> ต้องผ่านการลงทะเบียนข้อมูลร้านค้า ยืนยันตัวตน และผูกบัญชีรับเงินเพื่อลงประกาศปล่อยเช่าสินค้า</li>
                <li><strong>ผู้ดูแลระบบ (Admin):</strong> มีหน้าที่ตรวจสอบอนุมัติเอกสารยืนยันตัวตน ดูแลความเรียบร้อยของสินค้า และระงับบัญชีที่ละเมิดข้อตกลง</li>
              </ul>
            </div>
            <div class="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <h3 class="font-bold text-slate-900 mb-1">1.2 สินค้าต้องห้ามบนแพลตฟอร์ม</h3>
              <p class="text-slate-600">
                ห้ามลงประกาศเช่ายืมสินค้าที่ผิดกฎหมาย อาวุธ สารเสพติด สินค้าละเมิดลิขสิทธิ์ หรือทรัพย์สินที่ผู้ลงประกาศไม่มีสิทธิ์ครอบครองโดยชอบธรรม หากตรวจพบระบบจะระงับบัญชีทันที
              </p>
            </div>
          </div>
        </template>

        <!-- Tab 2: Privacy -->
        <template v-else-if="activeTab === 'privacy'">
          <h2 class="text-2xl font-display font-bold text-brand-900">2. นโยบายความเป็นส่วนตัวและการคุ้มครองข้อมูล (PDPA)</h2>
          <p class="text-sm md:text-base">
            RentAll ให้ความสำคัญกับการคุ้มครองข้อมูลส่วนบุคคลตามพระราชบัญญัติคุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 (PDPA) โดยจัดเก็บข้อมูลเฉพาะที่จำเป็นต่อการยืนยันตัวตนและการทำสัญญาเช่ายืมเท่านั้น
          </p>
          <ul class="list-disc pl-5 space-y-2.5 text-sm md:text-base text-slate-600">
            <li><strong>ข้อมูลที่จัดเก็บ:</strong> ชื่อ-นามสกุล อีเมล เบอร์โทรศัพท์ ที่อยู่ เลขบัตรประชาชน (แสดงผลแบบปิดบังบางส่วนในระบบหลังบ้าน) และภาพเอกสารยืนยันตัวตน</li>
            <li><strong>วัตถุประสงค์การใช้งาน:</strong> เพื่อยืนยันตัวตนคู่สัญญา ป้องกันการฉ้อโกง ออกสัญญาเช่าดิจิทัล และติดต่อประสานงานกรณีเกิดข้อพิพาท</li>
            <li><strong>การเปิดเผยข้อมูล:</strong> จะไม่มีการจำหน่ายหรือส่งต่อข้อมูลส่วนบุคคลให้บุคคลภายนอก ยกเว้นกรณีที่จำเป็นต่อการส่งมอบสินค้าหรือตามคำสั่งกฎหมาย</li>
            <li><strong>สิทธิ์ของเจ้าของข้อมูล:</strong> ผู้ใช้สามารถแก้ไขข้อมูลส่วนตัวได้ในหน้าโปรไฟล์ หรือยื่นคำขอลบบัญชีผ่านศูนย์ช่วยเหลือได้ตลอดเวลา</li>
          </ul>
        </template>

        <!-- Tab 3: Rental -->
        <template v-else-if="activeTab === 'rental'">
          <h2 class="text-2xl font-display font-bold text-brand-900">3. นโยบายการเช่า การวางมัดจำ และการคืนสินค้า</h2>
          <div class="space-y-4 text-sm md:text-base text-slate-600">
            <div class="p-4 rounded-xl bg-teal-50/60 border border-teal-200">
              <h3 class="font-bold text-teal-900 mb-1">3.1 การคำนวณค่าเช่าและค่าธรรมเนียมแพลตฟอร์ม</h3>
              <p>รองรับการเช่ารายชั่วโมง รายวัน รายเดือน (ลด 10%) และรายปี (ลด 25%) โดยมีค่าธรรมเนียมดูแลระบบและสัญญาเช่าดิจิทัล 150 บาทต่อรายการ</p>
            </div>
            <div class="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <h3 class="font-bold text-slate-900 mb-1">3.2 เงินมัดจำประกันความเสียหาย</h3>
              <p>ผู้ให้เช่าสามารถกำหนดวงเงินมัดจำตามมูลค่าสินค้า ระบบจะคืนเงินมัดจำเต็มจำนวนภายใน 24 ชั่วโมงหลังผู้ให้เช่ายืนยันว่าได้รับสินค้าคืนในสภาพสมบูรณ์</p>
            </div>
            <div class="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <h3 class="font-bold text-slate-900 mb-1">3.3 การคืนสินค้าล่าช้าและความเสียหาย</h3>
              <p>กรณีคืนสินค้าเกินกำหนดเวลาโดยไม่แจ้งล่วงหน้า จะมีค่าปรับตามอัตราค่าเช่ารายชั่วโมง/รายวันของสินค้านั้น และหากสินค้าชำรุดจากการใช้งานผิดประเภท ผู้เช่ารับผิดชอบค่าซ่อมตามจริง</p>
            </div>
          </div>
        </template>

        <!-- Tab 4: Safety -->
        <template v-else>
          <h2 class="text-2xl font-display font-bold text-brand-900">4. มาตรฐานการยืนยันตัวตน (KYC) และความปลอดภัย</h2>
          <p class="text-sm md:text-base text-slate-600">
            เพื่อสร้างความมั่นใจให้ทุกฝ่ายบนแพลตฟอร์ม RentAll กำหนดขั้นตอนการยืนยันตัวตนและระบบพักเงินกลาง (Escrow) ดังนี้:
          </p>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div class="p-4 rounded-xl border border-slate-200 bg-slate-50">
              <h3 class="font-bold text-slate-900 mb-1.5">การยืนยันตัวตนผู้เช่า (Renter KYC)</h3>
              <p class="text-slate-600">ผู้ใช้งานทั่วไปสามารถยืนยันตัวตนด้วยตนเองผ่านหน้า <strong>ยืนยันตัวตนผู้เช่า</strong> โดยกรอกข้อมูลติดต่อ เลขบัตรประชาชน 13 หลัก และแนบภาพถ่ายยืนยันตัวตน</p>
            </div>
            <div class="p-4 rounded-xl border border-slate-200 bg-slate-50">
              <h3 class="font-bold text-slate-900 mb-1.5">ระบบพักเงินกลาง (Escrow Protection)</h3>
              <p class="text-slate-600">เงินค่าเช่าจะถูกดูแลโดยแพลตฟอร์มจนกว่าผู้เช่าจะได้รับสินค้าและตรวจสอบสภาพเรียบร้อย ลดความเสี่ยงการโอนเงินแล้วไม่ได้รับของ</p>
            </div>
          </div>
        </template>
      </article>
    </div>
  </div>
</template>
