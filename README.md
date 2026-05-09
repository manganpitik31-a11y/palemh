# Palemh Wallet

Lightweight, self-contained EVM crypto wallet packaged as a Chrome extension
(Manifest V3). Built with React + Vite + TypeScript + ethers v6.

> ⚠️ **Educational / development wallet.** Not audited. Don't store significant
> funds here. Always back up your seed phrase offline and never share it.

## Features

- 12-word BIP-39 mnemonic generation (`m/44'/60'/0'/0/0` derivation path)
- Import via mnemonic phrase or raw private key
- Password-encrypted vault stored in `chrome.storage.local`
  - PBKDF2-SHA256 (250k iterations) → AES-GCM-256 (Web Crypto API)
- Multi-network: Ethereum mainnet, BNB Smart Chain, Polygon, Sepolia (testnet)
- View native balance, copy address, refresh on demand
- Send native transactions with live gas estimation
- Transaction history via Etherscan-compatible explorers (BscScan,
  Polygonscan, Sepolia Etherscan)
- Reveal seed phrase / private key behind password re-entry
- Lock and reset wallet from settings

## Project structure

```
src/
├── assets/                 # Extension icons (16/48/128 px)
├── background/index.ts     # MV3 service worker (placeholder for future dApp connector)
├── lib/
│   ├── crypto.ts           # PBKDF2 + AES-GCM password encryption
│   ├── explorer.ts         # Etherscan-compatible txlist client
│   ├── network.ts          # Network configs (RPC, chainId, explorer URLs)
│   ├── storage.ts          # chrome.storage.local wrapper (with localStorage fallback)
│   └── wallet.ts           # ethers v6: generate, import, balance, gas, send
└── popup/
    ├── App.tsx             # Router
    ├── components/Header.tsx
    ├── context/WalletContext.tsx
    ├── pages/              # Onboarding, Create, Import, Unlock, Home, Send, History, Settings, ShowSeed
    ├── index.html
    ├── main.tsx
    └── styles.css
manifest.config.ts          # MV3 manifest (built by @crxjs/vite-plugin)
```

## Development

Requires Node.js 20+ and npm.

```bash
npm install
npm run dev      # Vite dev server on :5173 (also writes a live extension to dist/)
npm run build    # Production build -> dist/
npm run typecheck
npm run lint
```

### Loading the extension in Chrome

1. Run `npm run build`.
2. Open `chrome://extensions`.
3. Enable **Developer mode** (top right).
4. Click **Load unpacked** and select the generated `dist/` directory.
5. Pin **Palemh Wallet** in the Chrome toolbar and click it to open the popup.

For hot-reload during development you can also load `dist/` after running
`npm run dev` — `@crxjs/vite-plugin` will keep the extension in sync.

## Networks & RPCs

Public RPC endpoints are used by default. They have rate limits; for serious
testing consider a paid provider (Alchemy, Infura, QuickNode) and edit
`src/lib/network.ts`.

| Network            | Chain ID  | Default RPC                                          |
| ------------------ | --------- | ---------------------------------------------------- |
| Ethereum           | 1         | `https://eth.llamarpc.com`                           |
| BNB Smart Chain    | 56        | `https://bsc-dataseed.binance.org`                   |
| Polygon            | 137       | `https://polygon-rpc.com`                            |
| Sepolia (testnet)  | 11155111  | `https://ethereum-sepolia-rpc.publicnode.com`        |

### Transaction history API keys (optional)

Etherscan, BscScan, and Polygonscan all rate-limit anonymous calls. You can
add a free API key per explorer in **Settings → Explorer API keys**. Keys are
stored in `chrome.storage.local` only.

## Security notes

- Seed phrase / private key are encrypted with the user's password and never
  leave the browser.
- Decrypted secrets are kept in memory only while the popup is unlocked. The
  popup unmounts when closed, which clears decrypted state. Reopening requires
  re-entering the password.
- The wallet does **not** include hardware wallet support, anti-phishing
  warnings, or contract-call decoding. Treat this as a learning project, not a
  production wallet.

## License

MIT (see headers / LICENSE if added).
