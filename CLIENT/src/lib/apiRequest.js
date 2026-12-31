import axios from "axios";
import { API_URL } from "./config";
import { slowRequestEnded, slowRequestStarted } from "./wakeStore";

const apiRequest = axios.create({
    baseURL: `${API_URL}/api`,
    withCredentials: true,
});

// On a free host the server sleeps after a quiet spell and takes about a
// minute to wake up, so in a production build a request still waiting
// after a few seconds counts as slow, and the WakeNotice says why. Never
// during development, where nothing sleeps.
const SLOW_AFTER_MS = 5000;

if (import.meta.env.PROD) {
    apiRequest.interceptors.request.use((config) => {
        config.slowTimer = setTimeout(() => {
            config.isSlow = true;
            slowRequestStarted();
        }, SLOW_AFTER_MS);
        return config;
    });
    const finished = (config) => {
        if (!config) return;
        clearTimeout(config.slowTimer);
        if (config.isSlow) {
            config.isSlow = false;
            slowRequestEnded();
        }
    };
    apiRequest.interceptors.response.use(
        (res) => {
            finished(res.config);
            return res;
        },
        (err) => {
            finished(err.config);
            return Promise.reject(err);
        }
    );
}

// AuthContext registers what to do when the API says the session is over
// (401): it expired, or the password was changed on another device.
let sessionEnded = null;
export function onSessionEnded(callback) {
    sessionEnded = callback;
}

apiRequest.interceptors.response.use(
    (res) => res,
    (err) => {
        // A wrong password is a 401 too, but there was no session to end.
        const isSignIn = err.config?.url?.startsWith("/auth/");
        if (err.response?.status === 401 && !isSignIn) sessionEnded?.();
        return Promise.reject(err);
    }
);

// The message to show for a failed request. The API's own messages for
// mistakes in a request (4xx) are written for people; server errors aren't.
export function errorMessage(err, fallback = "Something went wrong. Please try again.") {
    const res = err?.response;
    if (!res) {
        return err?.isAxiosError
            ? "We can't reach the server. Check your connection and try again."
            : fallback;
    }
    if (res.status < 500 && typeof res.data?.message === "string") return res.data.message;
    return fallback;
}

export default apiRequest;
