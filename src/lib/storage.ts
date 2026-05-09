/**
 * Thin typed wrapper around chrome.storage.local with a localStorage fallback
 * (so the popup can be opened standalone in a regular tab during development).
 */

import type { EncryptedPayload } from "./crypto";

export interface StoredVault {
  /** Encrypted JSON payload containing { mnemonic?, privateKey? }. */
  encrypted: EncryptedPayload;
  /** Address derived at vault creation time. Used for lock-screen display. */
  address: string;
  /** "mnemonic" or "privateKey" — what the encrypted blob holds. */
  kind: "mnemonic" | "privateKey";
  /** When the vault was created (ms epoch). */
  createdAt: number;
}

export interface StoredSettings {
  networkId: string;
  /** Optional per-explorer API keys (Etherscan-style). */
  apiKeys?: Record<string, string>;
}

const VAULT_KEY = "palemh.vault.v1";
const SETTINGS_KEY = "palemh.settings.v1";

function hasChromeStorage(): boolean {
  return (
    typeof chrome !== "undefined" &&
    !!chrome.storage &&
    !!chrome.storage.local
  );
}

async function getRaw<T>(key: string): Promise<T | undefined> {
  if (hasChromeStorage()) {
    const result = await chrome.storage.local.get(key);
    return result[key] as T | undefined;
  }
  const raw = window.localStorage.getItem(key);
  return raw == null ? undefined : (JSON.parse(raw) as T);
}

async function setRaw<T>(key: string, value: T): Promise<void> {
  if (hasChromeStorage()) {
    await chrome.storage.local.set({ [key]: value });
    return;
  }
  window.localStorage.setItem(key, JSON.stringify(value));
}

async function removeRaw(key: string): Promise<void> {
  if (hasChromeStorage()) {
    await chrome.storage.local.remove(key);
    return;
  }
  window.localStorage.removeItem(key);
}

export const storage = {
  getVault: () => getRaw<StoredVault>(VAULT_KEY),
  setVault: (v: StoredVault) => setRaw(VAULT_KEY, v),
  clearVault: () => removeRaw(VAULT_KEY),
  getSettings: () => getRaw<StoredSettings>(SETTINGS_KEY),
  setSettings: (s: StoredSettings) => setRaw(SETTINGS_KEY, s),
};
