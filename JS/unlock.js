// JS/unlock.js

import {
    loadKeyAndVersion,
    refreshKey,
    checkToken
} from "./utility.js";

function showUnlockError(message) {
    const main = document.querySelector("main");
    if (!main) return;
    main.innerHTML = `<aside class="premium-status">${message}</aside>`;
}

async function unlockMain(url) {
    try {
        // Load encrypted content.
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        // Extract encryption metadata.
        const blob = await response.arrayBuffer();
        const bytes = new Uint8Array(blob); 
        const keyVersion = bytes[0];
        const iv = bytes.slice(1, 13);
        const ciphertext = blob.slice(13);

        // Check locally stored key.
        const {cryptoKey: cachedKey, keyVersion: storedVersion} = await loadKeyAndVersion();
        let cryptoKey = cachedKey;
        // Only request a key when necessary.
        if (!cryptoKey || storedVersion !== keyVersion) {
            const jwt = checkToken();
            if (!jwt) {
                showUnlockError("This content is locked. If you have purchased access, please connect to the internet and sign in again.");
                return;
            }
            cryptoKey = await refreshKey(jwt);
        }
        // Decrypt locally.
        const plaintext = await crypto.subtle.decrypt(
            { name: "AES-GCM", iv },
            cryptoKey,
            ciphertext
        );
        const mainContent = new TextDecoder().decode(plaintext);
        document.querySelector("main").innerHTML = mainContent;
        } 
        catch (err) {console.error("Premium unlock failed:", err);
        showUnlockError("Unable to unlock content. Please try again when connected to the internet."
        );
    }
}

async function autoUnlock() {
    const filename = window.location.pathname.split("/").pop();
    if (!filename?.endsWith(".html")) return;
    const encFile = "../Premium-enc/" + filename.replace(/\.html$/, ".enc");
    await unlockMain(encFile);
}

document.addEventListener("DOMContentLoaded", autoUnlock);