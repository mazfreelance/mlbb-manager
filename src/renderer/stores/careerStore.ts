import { defineStore } from "pinia";
import type { CareerSave } from "@shared/api";
import {
  createCareer as createCareerRequest,
  deleteCareer as deleteCareerRequest,
  getCareers,
  loadCareer as loadCareerRequest
} from "@/services/apiClient";
import { useGameStore } from "@/stores/gameStore";

interface CareerStoreState {
  careers: CareerSave[];
  activeCareer: CareerSave | null;
  loading: boolean;
}

export const useCareerStore = defineStore("career", {
  state: (): CareerStoreState => ({
    careers: [],
    activeCareer: null,
    loading: false
  }),
  getters: {
    hasActiveCareer: (state) => !!state.activeCareer
  },
  actions: {
    async loadCareers() {
      this.loading = true;
      try {
        const result = await getCareers();
        this.careers = result.careers;
        this.activeCareer = result.activeCareer;
      } finally {
        this.loading = false;
      }
    },
    async createCareer(input: {
      saveName: string;
      managerName: string;
      clubName: string;
      startingTeamId: number;
    }) {
      this.loading = true;
      try {
        const result = await createCareerRequest(input);
        this.activeCareer = result.activeCareer;
        this.careers = result.careers ?? [];
        if (this.careers.length === 0) {
          await this.loadCareers();
        }
        const gameStore = useGameStore();
        await gameStore.initializeWorld();
      } finally {
        this.loading = false;
      }
    },
    async loadCareer(saveId: number) {
      this.loading = true;
      try {
        const result = await loadCareerRequest({ saveId });
        this.activeCareer = result.activeCareer;
        await this.loadCareers();
        const gameStore = useGameStore();
        await gameStore.initializeWorld();
      } finally {
        this.loading = false;
      }
    },
    async deleteCareer(saveId: number) {
      this.loading = true;
      try {
        const result = await deleteCareerRequest({ saveId });
        this.activeCareer = result.activeCareer;
        this.careers = result.careers ?? [];
      } finally {
        this.loading = false;
      }
    }
  }
});
