import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "../components/Header";
import { useWallet } from "../context/WalletContext";
import {
  estimateNativeTransferFee,
  isAddress,
  sendNativeTransaction,
  type GasEstimate,
} from "../../lib/wallet";

export function Send() {
  const nav = useNavigate();
  const { unlocked, network } = useWallet();
  const [to, setTo] = useState("");
  const [amount, setAmount] = useState("");
  const [estimate, setEstimate] = useState<GasEstimate | undefined>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [resultHash, setResultHash] = useState<string | undefined>();
  const [resultUrl, setResultUrl] = useState<string | undefined>();

  useEffect(() => {
    let cancelled = false;
    async function run() {
      if (!unlocked || !isAddress(to) || !amount || Number(amount) <= 0) {
        setEstimate(undefined);
        return;
      }
      try {
        const e = await estimateNativeTransferFee(
          unlocked.address,
          to,
          amount,
          network,
        );
        if (!cancelled) setEstimate(e);
      } catch {
        if (!cancelled) setEstimate(undefined);
      }
    }
    const t = setTimeout(run, 250);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [unlocked, network, to, amount]);

  if (!unlocked) return null;

  const onSend = async () => {
    setError(undefined);
    setResultHash(undefined);
    setResultUrl(undefined);
    if (!isAddress(to)) {
      setError("Invalid recipient address.");
      return;
    }
    if (!amount || Number(amount) <= 0) {
      setError("Amount must be positive.");
      return;
    }
    if (
      !window.confirm(
        `Send ${amount} ${network.symbol} on ${network.name} to ${to}?`,
      )
    ) {
      return;
    }
    setBusy(true);
    try {
      const tx = await sendNativeTransaction({
        unlocked,
        network,
        to: to.trim(),
        amount: amount.trim(),
      });
      setResultHash(tx.hash);
      setResultUrl(tx.explorerUrl);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Header />
      <div className="screen">
        <h2 className="title">
          Send {network.symbol}
          <span className="muted small" style={{ marginLeft: 8 }}>
            on {network.name}
          </span>
        </h2>

        <div>
          <label>Recipient address</label>
          <input
            value={to}
            onChange={(e) => setTo(e.target.value)}
            placeholder="0x..."
            spellCheck={false}
          />
        </div>
        <div>
          <label>Amount ({network.symbol})</label>
          <input
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            inputMode="decimal"
            placeholder="0.0"
          />
        </div>

        {estimate && (
          <div className="card small col">
            <div className="row between">
              <span className="muted">Gas limit</span>
              <span className="mono">{estimate.gasLimit}</span>
            </div>
            <div className="row between">
              <span className="muted">Gas price</span>
              <span className="mono">
                {Number(estimate.gasPriceGwei).toFixed(2)} gwei
              </span>
            </div>
            <div className="row between">
              <span className="muted">Estimated fee</span>
              <span className="mono">
                {Number(estimate.estimatedFeeNative).toFixed(8)}{" "}
                {network.symbol}
              </span>
            </div>
          </div>
        )}

        {error && <div className="error">{error}</div>}
        {resultHash && resultUrl && (
          <div className="success-banner col">
            <div>Transaction submitted!</div>
            <a href={resultUrl} target="_blank" rel="noopener noreferrer">
              View on explorer ↗
            </a>
            <span className="mono small">{resultHash}</span>
          </div>
        )}

        <div className="col" style={{ marginTop: "auto" }}>
          <button
            onClick={onSend}
            disabled={busy || !to || !amount || !!resultHash}
          >
            {busy ? "Sending..." : "Send"}
          </button>
          <button className="ghost" onClick={() => nav("/")}>
            Back
          </button>
        </div>
      </div>
    </>
  );
}
