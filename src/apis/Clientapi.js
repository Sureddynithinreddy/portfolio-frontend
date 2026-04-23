import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

// Auto-attach Bearer token
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("clientToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto-logout on 401 — token expired or invalid
API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("clientToken");
      localStorage.removeItem("clientUser");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

// ── Auth ──────────────────────────────────────────────────────────────────────
export const clientLogin  = (email, password) =>
  API.post("/auth/login",  { email, password });

export const clientSignup = (name, email, password) =>
  API.post("/auth/signup", { name, email, password });

// ── Projects ──────────────────────────────────────────────────────────────────
export const fetchMyProjects  = ()               => API.get("/projects");
export const fetchProjectById = (id)             => API.get(`/projects/${id}`);
export const submitProject    = (data)           => API.post("/projects", data);
export const updateMilestone  = (pid, mid, status) =>
  API.put(`/projects/${pid}/milestone/${mid}`, { status });

// ── Chat ──────────────────────────────────────────────────────────────────────
export const fetchChatByProject = (projectId) => API.get(`/chat/project/${projectId}`);
export const fetchChatRoom      = (chatId)     => API.get(`/chat/${chatId}`);

export default API;