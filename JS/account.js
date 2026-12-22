import { clearKeyAndVersion, loadKeyAndVersion} from "./utility.js";

function setStatusPair(ballots, checkmarks, isActive) {
  // When active (signed in or key present): checkmark is colored, ballot is grey.
  // When inactive: ballot is colored, checkmark is grey.
  ballots.forEach((el) => {
    el.classList.toggle("grey", isActive);
  });
  checkmarks.forEach((el) => {
    el.classList.toggle("grey", !isActive);
  });
}

async function updateAuthUI() {
  
  const token = localStorage.getItem("jwt");
  const hasToken = typeof token === "string" && token.trim().length > 0;

  const signOutBtn = document.getElementById("signOutBtn");
  if (signOutBtn) {
    signOutBtn.style.display = hasToken ? "block" : "none";
  }
  const signInBallot = document.querySelector(".signInBallot");
  const signInCheckmark = document.querySelector(".signInCheckmark");
setStatusPair(
    signInBallot ? [signInBallot] : [],
    signInCheckmark ? [signInCheckmark] : [],
    hasToken
  );

// 2. Unlock status indicators based on CryptoKey presence in IndexedDB
  const unlockBallots = document.querySelectorAll(".unlockBallot");
  const unlockCheckmarks = document.querySelectorAll(".unlockCheckmark");
  let hasKey = false;

  try {
    const { cryptoKey } = await loadKeyAndVersion();
    hasKey = Boolean(cryptoKey);
  } catch (err) {
    console.warn("Could not check IndexedDB key:", err);
  }

  setStatusPair(unlockBallots, unlockCheckmarks, hasKey);
}


export async function handleSignOut() {
  localStorage.removeItem("jwt");
  await clearKeyAndVersion();

  if (window.google?.accounts?.id?.disableAutoSelect) {
    google.accounts.id.disableAutoSelect();
  }

  await updateAuthUI();
}

window.updateAuthUI = updateAuthUI;

document.addEventListener("DOMContentLoaded", () => {
  updateAuthUI();
  const signOutBtn = document.getElementById("signOutBtn");
  if (signOutBtn) {
    signOutBtn.addEventListener("click", handleSignOut);
  }
});




