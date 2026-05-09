import { useState } from "react";
import { useWallet } from "../context/WalletContext";
import { shortenAddress } from "../../lib/wallet";

export function Unlock() {
  const { vault, unlock, resetWallet } = useWallet();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | undefined>();

  const onUnlock = async () => {
    setBusy(true);
    setError(undefined);
    try {
      await unlock(password);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const onReset = async () => {
    if (
      window.confirm(
        "Reset wallet? You will lose access unless you have your seed phrase backed up.",
      )
    ) {
      await resetWallet();
    }
  };

  return (
    <div className="screen">
      <div style={{ textAlign: "center", margin: "24px 0 8px" }}>
        <div
          style={{
            width: 48,
            height: 48,
            margin: "0 auto 12px",
            borderRadius: 12,
            background: "linear-gradient(135deg, #7c5cff, #3fb950)",
          }}
        />
        <h1 className="title">Unlock wallet</h1>
        {vault && (
          <p className="subtitle mono">{shortenAddress(vault.address, 6)}</p>
        )}
      </div>
      <div>
        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") void onUnlock();
          }}
          autoFocus
        />
      </div>
      {error && <div className="error">{error}</div>}
      <div className="col" style={{ marginTop: "auto" }}>
        <button onClick={onUnlock} disabled={busy || !password}>
          {busy ? "Unlocking..." : "Unlock"}
        </button>
        <button className="ghost" onClick={onReset}>
          Forgot password? Reset wallet
        </button>
      </div>
    </div>
  );
}
