import axios from "axios";
import { API_URL } from "./config";

const apiRequest = axios.create({
    baseURL: `${API_URL}/api`,
    withCredentials: true,
});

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
