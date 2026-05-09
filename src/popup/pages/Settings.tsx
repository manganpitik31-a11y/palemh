import { useNavigate } from "react-router-dom";
import { Header } from "../components/Header";
import { useWallet } from "../context/WalletContext";

export function Settings() {
  const nav = useNavigate();
  const { networks, settings, switchNetwork, setApiKey, lock, resetWallet } =
    useWallet();

  const onReset = async () => {
    if (
      window.confirm(
        "Reset wallet? All locally stored data will be erased. You will need your seed phrase to recover.",
      )
    ) {
      await resetWallet();
      nav("/", { replace: true });
    }
  };

  return (
    <>
      <Header />
      <div className="screen">
        <h2 className="title">Settings</h2>

        <div className="card col">
          <div>
            <label>Network</label>
            <select
              value={settings.networkId}
              onChange={(e) => void switchNetwork(e.target.value)}
            >
              {Object.values(networks).map((n) => (
                <option key={n.id} value={n.id}>
                  {n.name}
                  {n.isTestnet ? " (testnet)" : ""}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="card col">
          <h3 className="small" style={{ margin: 0 }}>
            Explorer API keys (optional)
          </h3>
          <p className="muted small" style={{ margin: 0 }}>
            Improves transaction history rate limits. Get a free key at the
            corresponding explorer.
          </p>
          {Object.values(networks).map((n) => (
            <div key={n.id}>
              <label>{n.name}</label>
              <input
                type="password"
                value={settings.apiKeys?.[n.id] ?? ""}
                onChange={(e) => void setApiKey(n.id, e.target.value)}
                placeholder="API key"
              />
            </div>
          ))}
        </div>

        <div className="card col">
          <h3 className="small" style={{ margin: 0 }}>
            Security
          </h3>
          <button className="secondary" onClick={() => nav("/settings/seed")}>
            Reveal seed phrase / private key
          </button>
          <button className="secondary" onClick={() => lock()}>
            Lock wallet
          </button>
          <button className="danger" onClick={onReset}>
            Reset wallet
          </button>
        </div>

        <div className="col">
          <button className="ghost" onClick={() => nav("/")}>
            Back
          </button>
        </div>
      </div>
    </>
  );
}
