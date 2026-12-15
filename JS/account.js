import { clearKeyAndVersion } from "./utility.js";

function updateAuthUI() {
  const token = localStorage.getItem("jwt");
  const hasToken = typeof token === "string" && token.trim().length > 0;

  const signOutBtn = document.getElementById("sign_out_btn");
  const statusEl = document.getElementById("auth_status");

  if (signOutBtn) {
    signOutBtn.style.display = hasToken ? "inline-block" : "none";
  }
  if (statusEl) {
    statusEl.textContent = hasToken ? "Signed in (token stored)" : "Not signed in";
  }
}

export async function handleSignOut() {
  localStorage.removeItem("jwt");

  if (window.premiumCache) {
    window.premiumCache = null;
  }

  await clearKeyAndVersion();

  if (window.google?.accounts?.id?.disableAutoSelect) {
    google.accounts.id.disableAutoSelect();
  }

  updateAuthUI();
}

document.addEventListener("DOMContentLoaded", () => {
  updateAuthUI();
  const signOutBtn = document.getElementById("sign_out_btn");
  if (signOutBtn) {
    signOutBtn.addEventListener("click", handleSignOut);
  }
});