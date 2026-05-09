import { useNavigate } from "react-router-dom";
import { useWallet } from "../context/WalletContext";

export function Header({ showSettings = true }: { showSettings?: boolean }) {
  const { network, lock } = useWallet();
  const nav = useNavigate();
  return (
    <div className="header">
      <div className="brand">
        <div className="brand-mark" />
        <span>Palemh Wallet</span>
      </div>
      <div className="row">
        <button
          className={`network-pill${network.isTestnet ? " testnet" : ""}`}
          onClick={() => nav("/settings")}
          aria-label={`Network: ${network.name}`}
        >
          <span className="dot" />
          {network.name}
        </button>
        {showSettings && (
          <button
            className="ghost"
            onClick={() => lock()}
            aria-label="Lock wallet"
            title="Lock wallet"
          >
            🔒
          </button>
        )}
      </div>
    </div>
  );
}
