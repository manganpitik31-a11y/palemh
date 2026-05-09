import { Navigate, Route, Routes } from "react-router-dom";
import { useWallet } from "./context/WalletContext";
import { Onboarding } from "./pages/Onboarding";
import { CreateWallet } from "./pages/CreateWallet";
import { ImportWallet } from "./pages/ImportWallet";
import { Unlock } from "./pages/Unlock";
import { Home } from "./pages/Home";
import { Send } from "./pages/Send";
import { History } from "./pages/History";
import { Settings } from "./pages/Settings";
import { ShowSeed } from "./pages/ShowSeed";

export function App() {
  const { status } = useWallet();

  if (status === "loading") {
    return (
      <div className="screen center">
        <div className="spinner" />
      </div>
    );
  }

  if (status === "no-vault") {
    return (
      <Routes>
        <Route path="/" element={<Onboarding />} />
        <Route path="/create" element={<CreateWallet />} />
        <Route path="/import" element={<ImportWallet />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  }

  if (status === "locked") {
    return <Unlock />;
  }

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/send" element={<Send />} />
      <Route path="/history" element={<History />} />
      <Route path="/settings" element={<Settings />} />
      <Route path="/settings/seed" element={<ShowSeed />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
