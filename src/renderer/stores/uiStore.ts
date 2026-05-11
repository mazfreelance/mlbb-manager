import { defineStore } from "pinia";

export type ToastKind = "success" | "error" | "info";

export interface ToastMessage {
  id: number;
  kind: ToastKind;
  title: string;
  detail?: string;
}

interface UIState {
  toasts: ToastMessage[];
  nextToastId: number;
}

export const useUIStore = defineStore("ui", {
  state: (): UIState => ({
    toasts: [],
    nextToastId: 1
  }),
  actions: {
    pushToast(input: Omit<ToastMessage, "id">) {
      const id = this.nextToastId++;
      this.toasts.push({ id, ...input });

      setTimeout(() => {
        this.dismissToast(id);
      }, 3500);
    },
    dismissToast(id: number) {
      this.toasts = this.toasts.filter((toast) => toast.id !== id);
    }
  }
});
