import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "../components/Header";
import { useWallet } from "../context/WalletContext";
import { getNativeBalance, shortenAddress } from "../../lib/wallet";

export function Home() {
  const nav = useNavigate();
  const { unlocked, network } = useWallet();
  const [balance, setBalance] = useState<string | undefined>();
  const [error, setError] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const refresh = useCallback(async () => {
    if (!unlocked) return;
    setLoading(true);
    setError(undefined);
    try {
      const b = await getNativeBalance(unlocked.address, network);
      setBalance(b);
    } catch (e) {
      setError((e as Error).message);
      setBalance(undefined);
    } finally {
      setLoading(false);
    }
  }, [unlocked, network]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  if (!unlocked) return null;

  const copyAddress = async () => {
    await navigator.clipboard.writeText(unlocked.address);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <>
      <Header />
      <div className="screen">
        <div className="card col" style={{ alignItems: "center" }}>
          <span className="muted small">Account</span>
          <div
            className="address"
            onClick={copyAddress}
            title="Click to copy"
          >
            {shortenAddress(unlocked.address, 6)}
          </div>
          {copied && <span className="success small">Copied!</span>}
          <div className="balance" style={{ marginTop: 8 }}>
            {loading
              ? "..."
              : balance
                ? Number(balance).toFixed(6)
                : "—"}
            <span className="symbol">{network.symbol}</span>
          </div>
          {error && <div className="error">{error}</div>}
          <button className="ghost small" onClick={refresh} disabled={loading}>
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        <div className="actions">
          <button onClick={() => nav("/send")}>Send</button>
          <button className="secondary" onClick={() => nav("/history")}>
            History
          </button>
        </div>

        <div className="row between">
          <button className="ghost small" onClick={() => nav("/settings")}>
            ⚙ Settings
          </button>
          {network.isTestnet && (
            <span className="muted small">Testnet active</span>
          )}
        </div>
      </div>
    </>
  );
}
