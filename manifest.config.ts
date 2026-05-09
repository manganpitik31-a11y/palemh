import { defineManifest } from "@crxjs/vite-plugin";
import pkg from "./package.json" with { type: "json" };

export default defineManifest({
  manifest_version: 3,
  name: "Palemh Wallet",
  short_name: "Palemh",
  description:
    "Lightweight EVM (Ethereum / BSC / Polygon) crypto wallet — generate, import, view balance, send, history.",
  version: pkg.version,
  icons: {
    "16": "src/assets/icon-16.png",
    "48": "src/assets/icon-48.png",
    "128": "src/assets/icon-128.png",
  },
  action: {
    default_popup: "src/popup/index.html",
    default_title: "Palemh Wallet",
    default_icon: {
      "16": "src/assets/icon-16.png",
      "48": "src/assets/icon-48.png",
      "128": "src/assets/icon-128.png",
    },
  },
  background: {
    service_worker: "src/background/index.ts",
    type: "module",
  },
  permissions: ["storage"],
  host_permissions: [
    "https://*.etherscan.io/*",
    "https://*.bscscan.com/*",
    "https://*.polygonscan.com/*",
  ],
  content_security_policy: {
    extension_pages:
      "script-src 'self' 'wasm-unsafe-eval'; object-src 'self';",
  },
});
