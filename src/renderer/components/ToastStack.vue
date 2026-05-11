<template>
  <div class="pointer-events-none fixed right-4 top-4 z-50 flex w-[22rem] max-w-[calc(100vw-2rem)] flex-col gap-2">
    <article
      v-for="toast in uiStore.toasts"
      :key="toast.id"
      class="pointer-events-auto rounded-lg border px-3 py-2 shadow-lg backdrop-blur"
      :class="toastClass(toast.kind)"
    >
      <div class="flex items-start justify-between gap-3">
        <div>
          <p class="text-xs font-semibold uppercase tracking-wide">{{ toast.title }}</p>
          <p v-if="toast.detail" class="mt-1 text-xs opacity-90">{{ toast.detail }}</p>
        </div>
        <button
          class="rounded border border-white/20 px-1.5 py-0.5 text-[10px] hover:bg-white/10"
          @click="uiStore.dismissToast(toast.id)"
        >
          Close
        </button>
      </div>
    </article>
  </div>
</template>

<script setup lang="ts">
import type { ToastKind } from "@/stores/uiStore";
import { useUIStore } from "@/stores/uiStore";

const uiStore = useUIStore();

function toastClass(kind: ToastKind) {
  if (kind === "success") {
    return "border-emerald-500/40 bg-emerald-900/60 text-emerald-100";
  }
  if (kind === "error") {
    return "border-rose-500/40 bg-rose-900/60 text-rose-100";
  }
  return "border-sky-500/40 bg-sky-900/60 text-sky-100";
}
</script>
