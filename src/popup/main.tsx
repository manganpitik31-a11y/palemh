import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { WalletProvider } from "./context/WalletContext";
import { App } from "./App";
import "./styles.css";

const rootEl = document.getElementById("root");
if (!rootEl) throw new Error("#root not found");

createRoot(rootEl).render(
  <StrictMode>
    <MemoryRouter>
      <WalletProvider>
        <App />
      </WalletProvider>
    </MemoryRouter>
  </StrictMode>,
);
