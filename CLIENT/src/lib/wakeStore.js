import { create } from "zustand";

// How many API requests are still waiting after a few seconds (see
// apiRequest.js). The WakeNotice shows while there are any.
export const useWakeStore = create(() => ({ slow: 0 }));

export const slowRequestStarted = () => useWakeStore.setState((state) => ({ slow: state.slow + 1 }));
export const slowRequestEnded = () => useWakeStore.setState((state) => ({ slow: state.slow - 1 }));
