export const API_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8000").replace(/\/+$/, "");

export function getFriendlyApiError(
  err,
  fallback = "Unable to connect to the server. Please try again."
) {
  if (!err) return fallback;
  const msg = err.message || "";
  if (
    err.name === "TypeError" ||
    msg.includes("Failed to fetch") ||
    msg.includes("NetworkError") ||
    msg.includes("Load failed")
  ) {
    return "Unable to reach the backend server. If the free-tier backend is waking up from sleep, please wait 15–30 seconds and try again.";
  }
  return msg || fallback;
}

export function isReadOnlyDemoUser() {
  try {
    const user = JSON.parse(sessionStorage.getItem("resumeai_user") || "null");
    return Boolean(user?.is_read_only_demo);
  } catch {
    return false;
  }
}
