import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { generateMnemonic, createVault } from "../../lib/wallet";
import { useWallet } from "../context/WalletContext";

type Step = "warn" | "show" | "confirm" | "password";

export function CreateWallet() {
  const nav = useNavigate();
  const { refreshVault, unlock } = useWallet();
  const [step, setStep] = useState<Step>("warn");
  const [phrase] = useState(() => generateMnemonic());
  const [confirmInput, setConfirmInput] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);
  const [revealed, setRevealed] = useState(false);

  const words = useMemo(() => phrase.split(/\s+/), [phrase]);

  const onCopy = async () => {
    await navigator.clipboard.writeText(phrase);
  };

  const onConfirm = () => {
    if (confirmInput.trim() !== phrase) {
      setError("Seed phrase doesn't match. Please check the words and order.");
      return;
    }
    setError(undefined);
    setStep("password");
  };

  const onCreate = async () => {
    setError(undefined);
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== password2) {
      setError("Passwords don't match.");
      return;
    }
    setBusy(true);
    try {
      await createVault({
        password,
        source: { kind: "mnemonic", phrase },
      });
      await refreshVault();
      await unlock(password);
      nav("/", { replace: true });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (step === "warn") {
    return (
      <div className="screen">
        <h2 className="title">Create new wallet</h2>
        <p className="subtitle">
          You're about to generate a 12-word seed phrase. This phrase is the
          only way to recover your wallet.
        </p>
        <div className="warn-banner">
          <strong>Never share your seed phrase.</strong> Anyone with it can
          access your funds. Palemh stores it locally, encrypted with your
          password — but it cannot recover it for you.
        </div>
        <div className="col" style={{ marginTop: "auto" }}>
          <button onClick={() => setStep("show")}>I understand, continue</button>
          <button className="ghost" onClick={() => nav("/")}>
            Back
          </button>
        </div>
      </div>
    );
  }

  if (step === "show") {
    return (
      <div className="screen">
        <h2 className="title">Your seed phrase</h2>
        <p className="subtitle">Write these 12 words down in order.</p>
        <div className="card">
          <div className="seed-box">
            {words.map((w, i) => (
              <div key={i} className="seed-word">
                <span className="num">{i + 1}.</span>
                <span>{revealed ? w : "•••••"}</span>
              </div>
            ))}
          </div>
          <div className="row" style={{ justifyContent: "space-between" }}>
            <button
              className="ghost small"
              onClick={() => setRevealed((v) => !v)}
            >
              {revealed ? "Hide" : "Reveal"}
            </button>
            <button className="ghost small" onClick={onCopy}>
              Copy
            </button>
          </div>
        </div>
        <div className="col" style={{ marginTop: "auto" }}>
          <button onClick={() => setStep("confirm")}>I've saved it</button>
          <button className="ghost" onClick={() => nav("/")}>
            Cancel
          </button>
        </div>
      </div>
    );
  }

  if (step === "confirm") {
    return (
      <div className="screen">
        <h2 className="title">Confirm seed phrase</h2>
        <p className="subtitle">
          Type your 12-word seed phrase to confirm you saved it.
        </p>
        <textarea
          value={confirmInput}
          onChange={(e) => setConfirmInput(e.target.value)}
          placeholder="word1 word2 word3 ..."
        />
        {error && <div className="error">{error}</div>}
        <div className="col" style={{ marginTop: "auto" }}>
          <button onClick={onConfirm}>Confirm</button>
          <button className="ghost" onClick={() => setStep("show")}>
            Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="screen">
      <h2 className="title">Set password</h2>
      <p className="subtitle">
        Encrypts your seed locally. You'll need this every time you unlock the
        wallet. <strong>Cannot be recovered.</strong>
      </p>
      <div>
        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoFocus
        />
      </div>
      <div>
        <label>Confirm password</label>
        <input
          type="password"
          value={password2}
          onChange={(e) => setPassword2(e.target.value)}
        />
      </div>
      {error && <div className="error">{error}</div>}
      <div className="col" style={{ marginTop: "auto" }}>
        <button onClick={onCreate} disabled={busy}>
          {busy ? "Creating..." : "Create wallet"}
        </button>
        <button className="ghost" onClick={() => setStep("confirm")}>
          Back
        </button>
      </div>
    </div>
  );
}
