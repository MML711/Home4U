import { create } from "zustand";
import apiRequest from "./apiRequest";

// The number of chats with unread messages (the badge).
export const useNotificationStore = create((set) => ({
    number: 0,
    // When the newest live count was counted (by the API's clock).
    countedAt: 0,
    fetch: async() => {
        try {
            const res = await apiRequest("/users/notification");
            // The API responds with { number: <count> }.
            set({number: res.data.number});
        } catch (err) {
            console.log(err);
        }
    },
    // A count the API sends live ({ number, at }). One counted earlier than
    // the last one, but arriving later, is out of date.
    setLive: ({ number, at }) => {
        set((prev) => (at < prev.countedAt ? prev : { number, countedAt: at }));
    },
    decrease: () => {
        set(prev => ({number: Math.max(0, prev.number - 1)}));
    },
    reset: () => {
        set({number: 0});
    }
}));
