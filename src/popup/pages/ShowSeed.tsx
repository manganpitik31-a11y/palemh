import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "../components/Header";
import { useWallet } from "../context/WalletContext";
import { unlockVault } from "../../lib/wallet";

export function ShowSeed() {
  const nav = useNavigate();
  const { vault, unlocked } = useWallet();
  const [password, setPassword] = useState("");
  const [revealed, setRevealed] = useState<
    | { kind: "mnemonic"; mnemonic: string; privateKey: string }
    | { kind: "privateKey"; privateKey: string }
    | undefined
  >();
  const [error, setError] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);

  if (!unlocked || !vault) return null;

  const onReveal = async () => {
    setBusy(true);
    setError(undefined);
    try {
      const u = await unlockVault(vault, password);
      if (u.kind === "mnemonic") {
        setRevealed({
          kind: "mnemonic",
          mnemonic: u.mnemonic ?? "",
          privateKey: u.privateKey,
        });
      } else {
        setRevealed({ kind: "privateKey", privateKey: u.privateKey });
      }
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
        <h2 className="title">Reveal secret</h2>
        <div className="warn-banner">
          <strong>Never share this.</strong> Anyone with your seed phrase or
          private key can take all your funds.
        </div>

        {!revealed && (
          <>
            <div>
              <label>Confirm password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") void onReveal();
                }}
                autoFocus
              />
            </div>
            {error && <div className="error">{error}</div>}
            <div className="col">
              <button onClick={onReveal} disabled={busy || !password}>
                {busy ? "Verifying..." : "Reveal"}
              </button>
            </div>
          </>
        )}

        {revealed && revealed.kind === "mnemonic" && (
          <>
            <div className="card">
              <label>Seed phrase</label>
              <div className="seed-box">
                {revealed.mnemonic.split(/\s+/).map((w, i) => (
                  <div key={i} className="seed-word">
                    <span className="num">{i + 1}.</span>
                    <span>{w}</span>
                  </div>
                ))}
              </div>
              <button
                className="ghost small"
                onClick={() =>
                  navigator.clipboard.writeText(revealed.mnemonic)
                }
              >
                Copy phrase
              </button>
            </div>
            <div className="card col">
              <label>Private key</label>
              <div className="address mono">{revealed.privateKey}</div>
              <button
                className="ghost small"
                onClick={() =>
                  navigator.clipboard.writeText(revealed.privateKey)
                }
              >
                Copy private key
              </button>
            </div>
          </>
        )}

        {revealed && revealed.kind === "privateKey" && (
          <div className="card col">
            <label>Private key</label>
            <div className="address mono">{revealed.privateKey}</div>
            <button
              className="ghost small"
              onClick={() => navigator.clipboard.writeText(revealed.privateKey)}
            >
              Copy
            </button>
          </div>
        )}

        <div className="col" style={{ marginTop: "auto" }}>
          <button className="ghost" onClick={() => nav("/settings")}>
            Back
          </button>
        </div>
      </div>
    </>
  );
}
