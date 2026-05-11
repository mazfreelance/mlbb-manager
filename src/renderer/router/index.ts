import { createRouter, createWebHashHistory } from "vue-router";

import Dashboard from "@/pages/Dashboard.vue";
import Squad from "@/pages/Squad.vue";
import DraftRoom from "@/pages/DraftRoom.vue";
import MatchDay from "@/pages/MatchDay.vue";
import League from "@/pages/League.vue";
import Inbox from "@/pages/Inbox.vue";
import Settings from "@/pages/Settings.vue";
import TransferMarket from "@/pages/TransferMarket.vue";
import MainMenu from "@/pages/MainMenu.vue";
import NewCareer from "@/pages/NewCareer.vue";
import LoadCareer from "@/pages/LoadCareer.vue";

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: "/", name: "dashboard", component: Dashboard, meta: { title: "Dashboard" } },
    { path: "/main-menu", name: "main-menu", component: MainMenu, meta: { title: "Main Menu", shell: false } },
    { path: "/new-career", name: "new-career", component: NewCareer, meta: { title: "New Career", shell: false } },
    { path: "/load-career", name: "load-career", component: LoadCareer, meta: { title: "Load Career", shell: false } },
    { path: "/squad", name: "squad", component: Squad, meta: { title: "Squad" } },
    { path: "/draft-room", name: "draft-room", component: DraftRoom, meta: { title: "Draft Room" } },
    { path: "/match-day", name: "match-day", component: MatchDay, meta: { title: "Match Day" } },
    { path: "/league", name: "league", component: League, meta: { title: "League" } },
    { path: "/inbox", name: "inbox", component: Inbox, meta: { title: "Inbox" } },
    { path: "/transfer-market", name: "transfer-market", component: TransferMarket, meta: { title: "Transfer Market" } },
    { path: "/settings", name: "settings", component: Settings, meta: { title: "Settings", shell: false } }
  ]
});

export default router;
