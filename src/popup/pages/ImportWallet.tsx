import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  createVault,
  isValidMnemonic,
  isValidPrivateKey,
} from "../../lib/wallet";
import { useWallet } from "../context/WalletContext";

type Mode = "mnemonic" | "privateKey";

export function ImportWallet() {
  const nav = useNavigate();
  const { refreshVault, unlock } = useWallet();
  const [mode, setMode] = useState<Mode>("mnemonic");
  const [secret, setSecret] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | undefined>();

  const onImport = async () => {
    setError(undefined);
    const trimmed = secret.trim();
    if (mode === "mnemonic" && !isValidMnemonic(trimmed)) {
      setError("Invalid mnemonic phrase.");
      return;
    }
    if (mode === "privateKey" && !isValidPrivateKey(trimmed)) {
      setError("Invalid private key.");
      return;
    }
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
        source:
          mode === "mnemonic"
            ? { kind: "mnemonic", phrase: trimmed }
            : { kind: "privateKey", privateKey: trimmed },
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

  return (
    <div className="screen">
      <h2 className="title">Import wallet</h2>
      <div className="tabs">
        <div
          className={`tab${mode === "mnemonic" ? " active" : ""}`}
          onClick={() => setMode("mnemonic")}
          role="button"
        >
          Seed phrase
        </div>
        <div
          className={`tab${mode === "privateKey" ? " active" : ""}`}
          onClick={() => setMode("privateKey")}
          role="button"
        >
          Private key
        </div>
      </div>
      <div>
        <label>
          {mode === "mnemonic" ? "12 / 24 word phrase" : "Private key (hex)"}
        </label>
        <textarea
          value={secret}
          onChange={(e) => setSecret(e.target.value)}
          placeholder={
            mode === "mnemonic"
              ? "word1 word2 word3 ..."
              : "0x1234abcd..."
          }
        />
      </div>
      <div>
        <label>Password (encrypts secret locally)</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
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
        <button onClick={onImport} disabled={busy}>
          {busy ? "Importing..." : "Import wallet"}
        </button>
        <button className="ghost" onClick={() => nav("/")}>
          Back
        </button>
      </div>
    </div>
  );
}
