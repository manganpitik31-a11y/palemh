/**
 * Service worker for Palemh Wallet.
 *
 * Currently we keep all wallet state in the popup (with chrome.storage.local
 * for persistence). The service worker is reserved for future:
 *  - dApp connection / EIP-1193 provider injection via content script
 *  - lock-on-idle alarms
 *  - background balance polling for notifications
 *
 * For MV3 we still need a registered worker entry, even if it's near-empty.
 */

chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === "install") {
    console.log("[Palemh] Wallet installed");
  }
});

export {};
