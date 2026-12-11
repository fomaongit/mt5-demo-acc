// API helper. Base URL comes from VITE_API_URL when set; otherwise it stays
// empty so the Vite dev proxy handles "/api" requests (no CORS issues).
const BASE = import.meta.env.VITE_API_URL || "";

/**
 * Minimal fetch wrapper.
 * @param {string} path   e.g. "/api/config"
 * @param {object} [opts] { method, body, adminKey }
 * @returns {Promise<any>} parsed JSON
 */
export async function request(path, { method = "GET", body, adminKey } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (adminKey) headers["x-admin-key"] = adminKey;

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    // A dead backend (dev proxy target down, deploy asleep) answers with a
    // plain-text body, so there is no server sentence to show. Log the real
    // hint for whoever is running the app, and keep the UI message calm.
    if (data === null) {
      console.error(
        `[api] ${path} answered ${res.status} with a non-JSON body. ` +
          "The API server is probably not running."
      );
    }
    const message =
      (data && data.error) ||
      (data === null
        ? "The service did not respond. Please try again in a moment."
        : `Request failed with status ${res.status}`);
    const error = new Error(message);
    error.status = res.status;
    error.data = data;
    throw error;
  }

  return data;
}

// Thin, readable wrappers around the endpoints used by the pages.
export const getConfig = () => request("/api/config");

export const createDemoRequest = ({ tier, email, name }) =>
  request("/api/demo-request", { method: "POST", body: { tier, email, name } });

export const getTrades = (login) =>
  request(`/api/trades/${encodeURIComponent(login)}`);

export const getAdminPool = (adminKey) =>
  request("/api/admin/pool", { adminKey });

export const getAdminAccounts = (adminKey) =>
  request("/api/admin/accounts", { adminKey });
