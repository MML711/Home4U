import { create } from "zustand";

// A short message that something worked ("Your changes are saved."), shown
// by the Toast for a few seconds, also across a page change. `id` changes
// with every message, so the same message twice is shown afresh.
export const useNoticeStore = create((set) => ({
    notice: "",
    id: 0,
    show: (notice) => set((prev) => ({ notice, id: prev.id + 1 })),
    clear: () => set({ notice: "" }),
}));
