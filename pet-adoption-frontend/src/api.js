
import axios from "axios";

// All API requests go through the API Gateway.
export const API =
  import.meta.env.VITE_API_BASE_URL ?? "";

const KEY = "petcare-session";

// Load the logged-in user's session.
export function loadSession() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "null");
  } catch {
    return null;
  }
}

// Save or clear the user's session.
export function saveSession(session) {
  try {
    if (session) {
      localStorage.setItem(KEY, JSON.stringify(session));
    } else {
      localStorage.removeItem(KEY);
    }
  } catch {
    // Session storage may be unavailable.
  }
}

// Create Axios instance.
export const api = axios.create({
  baseURL: API,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add authentication token to requests.
api.interceptors.request.use(
  (config) => {
    const session = loadSession();

    if (session?.token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${session.token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Handle API responses and authentication errors.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || "";

    if (error.response?.status === 401 && !url.includes("/login")) {
      saveSession(null);
      window.dispatchEvent(new Event("petcare-expired"));
    }

    return Promise.reject(error);
  }
);

// Convert API errors into readable messages.
export function errMsg(error, fallback = "Something went wrong.") {
  if (!error?.response) {
    if (error?.code === "ECONNABORTED") {
      return "The server took too long to respond. Please try again.";
    }

    return "Can't reach the server. Check that the API gateway and services are running.";
  }

  const data = error.response.data;

  if (typeof data === "string" && data.trim() && !data.startsWith("<")) {
    return data;
  }

  if (data?.message && typeof data.message === "string") {
    return data.message;
  }

  if (error.response.status === 401) {
    return "Your session has expired. Please log in again.";
  }

  if (error.response.status === 403) {
    return "You don't have permission to do that.";
  }

  if (error.response.status === 404) {
    return "The requested information was not found.";
  }

  if (error.response.status >= 500) {
    return "A server error occurred. Please try again later.";
  }

  return fallback;
}

// Format pet age.
export function fmtAge(months) {
  if (months == null) return "Age unknown";

  if (months < 12) {
    return `${months} ${months === 1 ? "month" : "months"}`;
  }

  const y = Math.floor(months / 12);
  const m = months % 12;

  const years = `${y} ${y === 1 ? "year" : "years"}`;

  return m ? `${years}, ${m} mo` : years;
}

// Format dates.
export function fmtDate(value) {
  if (!value) return "";

  const d = new Date(value);

  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
}

// Display an emoji based on pet species.
export function speciesEmoji(species = "") {
  const s = species.toLowerCase();

  if (s.includes("dog")) return "🐶";
  if (s.includes("cat")) return "🐱";
  if (s.includes("rabbit")) return "🐰";
  if (s.includes("bird")) return "🐦";

  return "🐾";
}
