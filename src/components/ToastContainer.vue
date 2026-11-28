<script setup>
import { useToast } from '@/composables/useToast'

const { toasts, remove } = useToast()

const styleMap = {
  success: 'bg-emerald-900 text-white border-emerald-700',
  error: 'bg-rose-900 text-white border-rose-700',
  warning: 'bg-amber-900 text-white border-amber-700',
  info: 'bg-brand-900 text-white border-brand-700',
}
</script>

<template>
  <div
    aria-live="polite"
    class="fixed bottom-20 md:bottom-5 right-4 z-[100] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
  >
    <TransitionGroup name="toast">
      <div
        v-for="t in toasts"
        :key="t.id"
        :class="[
          'pointer-events-auto flex items-start justify-between gap-3 px-4 py-3.5 rounded-xl border shadow-lg text-sm font-medium',
          styleMap[t.type] || styleMap.info,
        ]"
        role="status"
      >
        <div class="flex items-start gap-2.5">
          <svg v-if="t.type === 'success'" class="w-5 h-5 text-emerald-300 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
          </svg>
          <svg v-else-if="t.type === 'error'" class="w-5 h-5 text-rose-300 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
          </svg>
          <svg v-else class="w-5 h-5 text-teal-300 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 100 20 10 10 0 000-20z" />
          </svg>
          <span class="leading-snug">{{ t.message }}</span>
        </div>
        <button
          @click="remove(t.id)"
          aria-label="ปิดการแจ้งเตือน"
          class="text-white/70 hover:text-white transition p-0.5"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition: opacity 200ms ease, transform 200ms cubic-bezier(0.22, 1, 0.36, 1);
}
.toast-enter-from {
  opacity: 0;
  transform: translateY(-8px) scale(0.98);
}
.toast-leave-to {
  opacity: 0;
  transform: translateX(16px);
}
</style>
