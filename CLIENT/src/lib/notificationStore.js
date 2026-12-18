import { create } from "zustand";
import apiRequest from "./apiRequest";

export const useNotificationStore = create((set) => ({
    number: 0,
    fetch: async() => {
        try {
            const res = await apiRequest("/users/notification");
            // The API responds with { number: <count> }.
            set({number: res.data.number});
        } catch (err) {
            console.log(err);
        }
    },
    decrease: () => {
        set(prev => ({number: Math.max(0, prev.number - 1)}));
    },
    reset: () => {
        set({number: 0});
    }
}));