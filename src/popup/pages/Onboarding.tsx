import { useNavigate } from "react-router-dom";

export function Onboarding() {
  const nav = useNavigate();
  return (
    <div className="screen">
      <div style={{ textAlign: "center", margin: "24px 0 12px" }}>
        <div
          style={{
            width: 56,
            height: 56,
            margin: "0 auto 12px",
            borderRadius: 14,
            background: "linear-gradient(135deg, #7c5cff, #3fb950)",
          }}
        />
        <h1 className="title">Welcome to Palemh</h1>
        <p className="subtitle">
          Lightweight EVM wallet for Ethereum, BSC, Polygon, and Sepolia.
        </p>
      </div>
      <div className="warn-banner">
        Educational / dev wallet. Don't store significant funds. Always back up
        your seed phrase offline.
      </div>
      <div className="col" style={{ marginTop: "auto" }}>
        <button onClick={() => nav("/create")}>Create new wallet</button>
        <button className="secondary" onClick={() => nav("/import")}>
          Import existing wallet
        </button>
      </div>
    </div>
  );
}
