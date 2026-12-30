// Where the API runs. Set VITE_API_URL in CLIENT/.env to use another address.
// Without it: the API's port on this computer in development, and the site's
// own address in a production build, where the API serves the website.
export const API_URL =
  import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:8800" : window.location.origin);
