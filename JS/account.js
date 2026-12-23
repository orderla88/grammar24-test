import {
    checkToken,
    getAccountData,
    syncPremiumKey,
    loadKeyAndVersion,
    clearKeyAndVersion
} from "./utility.js";


// Fetches latest user data and reflects it in UI.
async function initializeAccount() {
    const jwt = checkToken();

    if (!jwt) {
        await updateAuthUI();
        return;
    }
    try {
        const user = await getAccountData(jwt);
        console.log("Account information:", user);
        if (user.premium === true) {
            await syncPremiumKey();
        }
    } catch (err) {
        console.error("Account initialization failed:", err);
    }
    await updateAuthUI();
}

// Utility function that toggles marks.
function setStatusPair(ballots, checkmarks, isActive) {
  ballots.forEach((el) => {
    el.classList.toggle("grey", isActive);
  });
  checkmarks.forEach((el) => {
    el.classList.toggle("grey", !isActive);
  });
}

// Updates marks' color and sign out button's presence.
async function updateAuthUI() {
  
  const token = checkToken();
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

// Removes token and key, calls updateAuthUI().
export async function handleSignOut() {
  localStorage.removeItem("jwt");
  await clearKeyAndVersion();

  if (window.google?.accounts?.id?.disableAutoSelect) {
    google.accounts.id.disableAutoSelect();
  }

  await updateAuthUI();
}

// updates UI after sign in. 
window.initializeAccount = initializeAccount;

// Set things up upon page load.
document.addEventListener("DOMContentLoaded", () => {
    initializeAccount();
    const signOutBtn = document.getElementById("signOutBtn");
    if (signOutBtn) {
        signOutBtn.addEventListener("click", handleSignOut);
    }
});




