<template>
  <section class="rounded-2xl border border-white/10 bg-slate-900/80 p-4 shadow-xl backdrop-blur transition hover:-translate-y-0.5">
    <div class="rounded-xl bg-gradient-to-r from-blue-700/60 via-cyan-600/40 to-amber-500/25 p-3">
      <div class="flex items-center justify-between gap-3">
        <div>
          <p class="text-sm font-bold text-white">{{ player.name }}</p>
          <FormBadge :role="player.role" />
        </div>
        <RatingCircle :value="overall" />
      </div>
    </div>
    <div class="mt-3 grid grid-cols-2 gap-3 text-xs text-slate-300">
      <p>Mechanics <span class="font-semibold text-white">{{ player.mechanics.toFixed(1) }}</span></p>
      <p>Macro <span class="font-semibold text-white">{{ player.macro.toFixed(1) }}</span></p>
      <p>Hero Pool <span class="font-semibold text-white">{{ player.heroPool }}</span></p>
      <p>Potential <span class="font-semibold text-amber-300">{{ stars }}</span></p>
    </div>
    <div class="mt-3">
      <p class="mb-1 text-[10px] uppercase tracking-wide text-slate-400">Morale</p>
      <MoraleBar :value="player.morale" />
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from "vue";
import type { Player } from "@shared/api";
import FormBadge from "@/components/ui/FormBadge.vue";
import MoraleBar from "@/components/ui/MoraleBar.vue";
import RatingCircle from "@/components/ui/RatingCircle.vue";

const props = defineProps<{ player: Player }>();
const overall = computed(() => Math.round((props.player.mechanics + props.player.macro + props.player.potential) / 3));
const stars = computed(() => "★".repeat(Math.max(1, Math.min(5, Math.round(props.player.potential / 20)))));
</script>
