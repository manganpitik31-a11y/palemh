/**
 * EVM network configurations supported by Palemh Wallet.
 * Uses public RPC endpoints by default; users can override in Settings.
 */

export interface NetworkConfig {
  id: string;
  name: string;
  chainId: number;
  symbol: string;
  decimals: number;
  rpcUrl: string;
  explorerUrl: string;
  /** Explorer API base URL (Etherscan-compatible). */
  explorerApiUrl: string;
  isTestnet?: boolean;
}

export const NETWORKS: Record<string, NetworkConfig> = {
  ethereum: {
    id: "ethereum",
    name: "Ethereum",
    chainId: 1,
    symbol: "ETH",
    decimals: 18,
    rpcUrl: "https://eth.llamarpc.com",
    explorerUrl: "https://etherscan.io",
    explorerApiUrl: "https://api.etherscan.io/api",
  },
  bsc: {
    id: "bsc",
    name: "BNB Smart Chain",
    chainId: 56,
    symbol: "BNB",
    decimals: 18,
    rpcUrl: "https://bsc-dataseed.binance.org",
    explorerUrl: "https://bscscan.com",
    explorerApiUrl: "https://api.bscscan.com/api",
  },
  polygon: {
    id: "polygon",
    name: "Polygon",
    chainId: 137,
    symbol: "POL",
    decimals: 18,
    rpcUrl: "https://polygon-rpc.com",
    explorerUrl: "https://polygonscan.com",
    explorerApiUrl: "https://api.polygonscan.com/api",
  },
  sepolia: {
    id: "sepolia",
    name: "Sepolia (testnet)",
    chainId: 11155111,
    symbol: "ETH",
    decimals: 18,
    rpcUrl: "https://ethereum-sepolia-rpc.publicnode.com",
    explorerUrl: "https://sepolia.etherscan.io",
    explorerApiUrl: "https://api-sepolia.etherscan.io/api",
    isTestnet: true,
  },
};

export const DEFAULT_NETWORK_ID = "ethereum";

export function getNetwork(id: string): NetworkConfig {
  const net = NETWORKS[id];
  if (!net) throw new Error(`Unknown network: ${id}`);
  return net;
}
