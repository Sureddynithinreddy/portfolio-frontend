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
export const fetchMyProjects  = ()    => API.get("/projects");
export const fetchProjectById = (id)  => API.get(`/projects/${id}`);

export const submitProject = (data)   => API.post("/projects", data);

// FIX: the backend route is PUT /projects/:id/milestone/:milestoneId (no /approve suffix)
export const approveMilestone = (projectId, milestoneId, status = "Completed") =>
  API.put(`/projects/${projectId}/milestone/${milestoneId}`, { status });

export const updateMilestone = (pid, mid, status) =>
  API.put(`/projects/${pid}/milestone/${mid}`, { status });

// ── Chat ──────────────────────────────────────────────────────────────────────
export const fetchChatByProject = (projectId) => API.get(`/chat/project/${projectId}`);
export const fetchChatRoom      = (chatId)     => API.get(`/chat/${chatId}`);

// ── Escrow ────────────────────────────────────────────────────────────────────
/**
 * recordEscrowCreated
 * Called after the on-chain create_project tx lands successfully.
 * Body: { onChainProjectId, clientWallet, adminWallet, totalLamports, txSig, milestoneLamports }
 */
export const recordEscrowCreated = (projectId, data) =>
  API.post(`/escrow/${projectId}/create`, data);

/**
 * recordMilestoneApproval
 * Called after client OR admin signs approve_milestone on-chain.
 * Body: { milestoneIndex, approvedBy: "client"|"admin", txSig }
 */
export const recordMilestoneApproval = (projectId, data) =>
  API.post(`/escrow/${projectId}/approve-milestone`, data);

/**
 * recordPaymentReleased
 * Called after release_milestone_payment tx lands on-chain.
 * Body: { milestoneIndex, txSig }
 */
export const recordPaymentReleased = (projectId, data) =>
  API.post(`/escrow/${projectId}/release-payment`, data);

/**
 * recordDisputeRaised
 * Body: { milestoneIndex, reason, txSig }
 */
export const recordDisputeRaised = (projectId, data) =>
  API.post(`/escrow/${projectId}/dispute`, data);

/**
 * recordDisputeResolved  — admin only
 * Body: { releaseToAdmin: boolean, txSig }
 */
export const recordDisputeResolved = (projectId, data) =>
  API.post(`/escrow/${projectId}/resolve-dispute`, data);

/**
 * recordProjectCancelled
 * Body: { txSig }
 */
export const recordProjectCancelled = (projectId, data) =>
  API.post(`/escrow/${projectId}/cancel`, data);

/**
 * fetchEscrowStatus
 * Returns current escrow snapshot + milestone states from MongoDB.
 */
export const fetchEscrowStatus = (projectId) =>
  API.get(`/escrow/${projectId}/status`);

export default API;