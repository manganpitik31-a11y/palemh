import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  DEFAULT_NETWORK_ID,
  NETWORKS,
  getNetwork,
  type NetworkConfig,
} from "../../lib/network";
import {
  storage,
  type StoredSettings,
  type StoredVault,
} from "../../lib/storage";
import { unlockVault, type UnlockedWallet } from "../../lib/wallet";

export type WalletStatus = "loading" | "no-vault" | "locked" | "unlocked";

interface WalletContextValue {
  status: WalletStatus;
  vault?: StoredVault;
  unlocked?: UnlockedWallet;
  network: NetworkConfig;
  networks: typeof NETWORKS;
  settings: StoredSettings;
  refreshVault: () => Promise<void>;
  unlock: (password: string) => Promise<void>;
  lock: () => void;
  switchNetwork: (id: string) => Promise<void>;
  setApiKey: (explorerKey: string, value: string) => Promise<void>;
  resetWallet: () => Promise<void>;
}

const WalletContext = createContext<WalletContextValue | undefined>(undefined);

const DEFAULT_SETTINGS: StoredSettings = {
  networkId: DEFAULT_NETWORK_ID,
  apiKeys: {},
};

export function WalletProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<WalletStatus>("loading");
  const [vault, setVault] = useState<StoredVault | undefined>();
  const [unlocked, setUnlocked] = useState<UnlockedWallet | undefined>();
  const [settings, setSettings] = useState<StoredSettings>(DEFAULT_SETTINGS);

  const refreshVault = useCallback(async () => {
    const [v, s] = await Promise.all([storage.getVault(), storage.getSettings()]);
    setVault(v);
    setSettings(s ?? DEFAULT_SETTINGS);
    if (!v) {
      setStatus("no-vault");
      setUnlocked(undefined);
    } else {
      setStatus((prev) => (prev === "unlocked" ? "unlocked" : "locked"));
    }
  }, []);

  useEffect(() => {
    void refreshVault();
  }, [refreshVault]);

  const unlock = useCallback(
    async (password: string) => {
      const v = vault ?? (await storage.getVault());
      if (!v) throw new Error("No wallet to unlock");
      const u = await unlockVault(v, password);
      setUnlocked(u);
      setVault(v);
      setStatus("unlocked");
    },
    [vault],
  );

  const lock = useCallback(() => {
    setUnlocked(undefined);
    setStatus(vault ? "locked" : "no-vault");
  }, [vault]);

  const switchNetwork = useCallback(
    async (id: string) => {
      const next: StoredSettings = { ...settings, networkId: id };
      await storage.setSettings(next);
      setSettings(next);
    },
    [settings],
  );

  const setApiKey = useCallback(
    async (explorerKey: string, value: string) => {
      const apiKeys = { ...(settings.apiKeys ?? {}) };
      if (value.trim()) apiKeys[explorerKey] = value.trim();
      else delete apiKeys[explorerKey];
      const next: StoredSettings = { ...settings, apiKeys };
      await storage.setSettings(next);
      setSettings(next);
    },
    [settings],
  );

  const resetWallet = useCallback(async () => {
    await storage.clearVault();
    setVault(undefined);
    setUnlocked(undefined);
    setStatus("no-vault");
  }, []);

  const network = useMemo(
    () => getNetwork(settings.networkId ?? DEFAULT_NETWORK_ID),
    [settings.networkId],
  );

  const value: WalletContextValue = {
    status,
    vault,
    unlocked,
    network,
    networks: NETWORKS,
    settings,
    refreshVault,
    unlock,
    lock,
    switchNetwork,
    setApiKey,
    resetWallet,
  };

  return (
    <WalletContext.Provider value={value}>{children}</WalletContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useWallet(): WalletContextValue {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used inside WalletProvider");
  return ctx;
}
