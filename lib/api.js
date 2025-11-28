// lib/api.js
const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

const TOKEN_KEY = "aksharam_web_cms_token";
const LOGIN_PATH = "/admin/login";

function getToken() {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

function authHeaders(extra = {}) {
  const token = getToken();
  const headers = { ...extra };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

function handleAuthError(status, body) {
  if (typeof window === "undefined") return;

  if (status === 401 || status === 403) {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch { }
    window.location.href = LOGIN_PATH;
  }
}

async function parseErrorResponse(res) {
  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    try {
      return await res.json();
    } catch {
      return null;
    }
  } else {
    try {
      const text = await res.text();
      return text ? { message: text } : null;
    } catch {
      return null;
    }
  }
}

export async function apiGet(path) {
  const res = await fetch(`${API_BASE}${path}`, {
    cache: "no-store",
    headers: authHeaders()
  });

  if (!res.ok) {
    const body = await parseErrorResponse(res);
    handleAuthError(res.status, body);
    throw new Error(body?.message || `Failed to fetch ${path}`);
  }

  return res.json();
}

export async function apiJson(path, method, body) {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(body)
  });

  if (!res.ok) {
    const body = await parseErrorResponse(res);
    handleAuthError(res.status, body);
    throw new Error(body?.message || "Request failed");
  }

  return res.json();
}

export async function apiDelete(path) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "DELETE",
    headers: authHeaders()
  });

  if (!res.ok) {
    const body = await parseErrorResponse(res);
    handleAuthError(res.status, body);
    throw new Error(body?.message || "Delete failed");
  }

  return res.json();
}

export async function apiForm(path, method, formData) {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: authHeaders(), // do NOT set Content-Type manually
    body: formData
  });

  if (!res.ok) {
    const body = await parseErrorResponse(res);
    handleAuthError(res.status, body);
    throw new Error(body?.message || "Request failed");
  }

  return res.json();
}
