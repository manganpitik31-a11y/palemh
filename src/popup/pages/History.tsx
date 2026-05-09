import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "../components/Header";
import { useWallet } from "../context/WalletContext";
import { fetchTxList, type ExplorerTx } from "../../lib/explorer";
import { formatEther, shortenAddress } from "../../lib/wallet";

function relTime(epochSec: string): string {
  const ts = Number(epochSec) * 1000;
  const diff = Date.now() - ts;
  if (diff < 60_000) return `${Math.floor(diff / 1000)}s ago`;
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  return new Date(ts).toLocaleDateString();
}

export function History() {
  const nav = useNavigate();
  const { unlocked, network, settings } = useWallet();
  const [txs, setTxs] = useState<ExplorerTx[] | undefined>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | undefined>();

  const refresh = useCallback(async () => {
    if (!unlocked) return;
    setLoading(true);
    setError(undefined);
    try {
      const apiKey = settings.apiKeys?.[network.id];
      const list = await fetchTxList(unlocked.address, network, apiKey);
      setTxs(list);
    } catch (e) {
      setError((e as Error).message);
      setTxs(undefined);
    } finally {
      setLoading(false);
    }
  }, [unlocked, network, settings]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  if (!unlocked) return null;

  return (
    <>
      <Header />
      <div className="screen">
        <div className="row between">
          <h2 className="title">Transactions</h2>
          <button className="ghost small" onClick={refresh} disabled={loading}>
            {loading ? "..." : "Refresh"}
          </button>
        </div>
        <p className="muted small">
          {network.name} · {shortenAddress(unlocked.address, 6)}
        </p>
        {error && <div className="error">{error}</div>}
        {!error && txs && txs.length === 0 && (
          <div className="muted">No transactions yet.</div>
        )}
        <div className="list">
          {txs?.map((tx) => {
            const isOut =
              tx.from.toLowerCase() === unlocked.address.toLowerCase();
            const counterparty = isOut ? tx.to : tx.from;
            const amount = formatEther(tx.value);
            return (
              <a
                key={tx.hash}
                href={`${network.explorerUrl}/tx/${tx.hash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="tx"
              >
                <div className="row between">
                  <span>{isOut ? "Sent" : "Received"}</span>
                  <span className={`amount ${isOut ? "out" : "in"}`}>
                    {isOut ? "-" : "+"}
                    {Number(amount).toFixed(6)} {network.symbol}
                  </span>
                </div>
                <div className="row between">
                  <span className="muted small">
                    {isOut ? "to" : "from"}{" "}
                    {shortenAddress(counterparty || "")}
                  </span>
                  <span className="muted small">{relTime(tx.timeStamp)}</span>
                </div>
                <span className="hash">{tx.hash}</span>
                {tx.isError === "1" && (
                  <span className="error small">Failed</span>
                )}
              </a>
            );
          })}
        </div>
        <div className="col" style={{ marginTop: "auto" }}>
          <button className="ghost" onClick={() => nav("/")}>
            Back
          </button>
        </div>
      </div>
    </>
  );
}
