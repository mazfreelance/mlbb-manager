<template>
  <section class="space-y-4">
    <PageTitle title="Inbox" eyebrow="Manager Office Feed">
      <template #actions>
        <PrimaryButton :disabled="loading.inbox || unreadCount === 0" @click="markAllAsRead">Mark All Read</PrimaryButton>
      </template>
    </PageTitle>

    <div class="flex items-center gap-3 text-xs text-slate-300">
      <label class="inline-flex items-center gap-2"><input v-model="showUnreadOnly" type="checkbox" class="rounded border-white/20 bg-slate-800" />Unread only</label>
      <span>{{ unreadCount }} unread / {{ inbox.length }} total</span>
    </div>

    <div class="grid gap-3">
      <NewsCard v-for="item in visibleInbox" :key="item.id" :item="item" @click="markIfUnread(item.id, item.isRead)" />
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { storeToRefs } from "pinia";
import { useGameStore } from "@/stores/gameStore";
import PageTitle from "@/components/ui/PageTitle.vue";
import PrimaryButton from "@/components/ui/PrimaryButton.vue";
import NewsCard from "@/components/ui/NewsCard.vue";

const gameStore = useGameStore();
const { inbox, loading } = storeToRefs(gameStore);
const showUnreadOnly = ref(false);
const unreadCount = computed(() => inbox.value.filter((item) => !item.isRead).length);
const visibleInbox = computed(() => showUnreadOnly.value ? inbox.value.filter((item) => !item.isRead) : inbox.value);

async function markIfUnread(id: number, isRead: boolean) { if (!isRead) await gameStore.markInboxAsRead(id); }
async function markAllAsRead() { for (const item of inbox.value.filter((msg) => !msg.isRead)) await gameStore.markInboxAsRead(item.id); }
onMounted(async () => { await gameStore.loadInbox(); });
</script>
