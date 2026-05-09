/**
 * Wallet creation, import, and provider helpers built on ethers v6.
 */

import {
  HDNodeWallet,
  JsonRpcProvider,
  Mnemonic,
  Wallet,
  formatEther,
  formatUnits,
  isAddress,
  parseEther,
  parseUnits,
} from "ethers";
import { encryptString, decryptString, type EncryptedPayload } from "./crypto";
import { type NetworkConfig } from "./network";
import { storage, type StoredVault } from "./storage";

export const DEFAULT_DERIVATION_PATH = "m/44'/60'/0'/0/0";

export interface UnlockedWallet {
  kind: "mnemonic" | "privateKey";
  /** The derived signer (no provider attached yet). */
  signer: Wallet | HDNodeWallet;
  /** Cleartext seed phrase, only present when kind === "mnemonic". */
  mnemonic?: string;
  privateKey: string;
  address: string;
}

/** Generate a fresh BIP-39 mnemonic (English, 128-bit / 12 words). */
export function generateMnemonic(): string {
  // ethers v6 derives a random mnemonic when no entropy is given to fromPhrase
  // but the cleanest API is HDNodeWallet.createRandom().
  const random = HDNodeWallet.createRandom();
  if (!random.mnemonic) throw new Error("Failed to generate mnemonic");
  return random.mnemonic.phrase;
}

export function isValidMnemonic(phrase: string): boolean {
  try {
    Mnemonic.fromPhrase(phrase.trim());
    return true;
  } catch {
    return false;
  }
}

export function isValidPrivateKey(pk: string): boolean {
  try {
    new Wallet(pk.trim());
    return true;
  } catch {
    return false;
  }
}

export { isAddress };

function fromMnemonic(phrase: string): HDNodeWallet {
  const m = Mnemonic.fromPhrase(phrase.trim());
  return HDNodeWallet.fromMnemonic(m, DEFAULT_DERIVATION_PATH);
}

function fromPrivateKey(pk: string): Wallet {
  return new Wallet(pk.trim());
}

export interface CreateVaultInput {
  password: string;
  source:
    | { kind: "mnemonic"; phrase: string }
    | { kind: "privateKey"; privateKey: string };
}

export async function createVault(input: CreateVaultInput): Promise<StoredVault> {
  const { password, source } = input;
  let address: string;
  let payloadPlain: string;
  if (source.kind === "mnemonic") {
    const w = fromMnemonic(source.phrase);
    address = w.address;
    payloadPlain = JSON.stringify({ mnemonic: source.phrase.trim() });
  } else {
    const w = fromPrivateKey(source.privateKey);
    address = w.address;
    payloadPlain = JSON.stringify({ privateKey: source.privateKey.trim() });
  }
  const encrypted: EncryptedPayload = await encryptString(payloadPlain, password);
  const vault: StoredVault = {
    encrypted,
    address,
    kind: source.kind,
    createdAt: Date.now(),
  };
  await storage.setVault(vault);
  return vault;
}

export async function unlockVault(
  vault: StoredVault,
  password: string,
): Promise<UnlockedWallet> {
  const plain = await decryptString(vault.encrypted, password);
  const parsed = JSON.parse(plain) as { mnemonic?: string; privateKey?: string };
  if (parsed.mnemonic) {
    const signer = fromMnemonic(parsed.mnemonic);
    return {
      kind: "mnemonic",
      signer,
      mnemonic: parsed.mnemonic,
      privateKey: signer.privateKey,
      address: signer.address,
    };
  }
  if (parsed.privateKey) {
    const signer = fromPrivateKey(parsed.privateKey);
    return {
      kind: "privateKey",
      signer,
      privateKey: signer.privateKey,
      address: signer.address,
    };
  }
  throw new Error("Vault is corrupted");
}

const providerCache = new Map<string, JsonRpcProvider>();

export function getProvider(net: NetworkConfig): JsonRpcProvider {
  const cached = providerCache.get(net.rpcUrl);
  if (cached) return cached;
  const provider = new JsonRpcProvider(net.rpcUrl, net.chainId, {
    staticNetwork: true,
  });
  providerCache.set(net.rpcUrl, provider);
  return provider;
}

export async function getNativeBalance(
  address: string,
  net: NetworkConfig,
): Promise<string> {
  const provider = getProvider(net);
  const wei = await provider.getBalance(address);
  return formatEther(wei);
}

export interface SendTxInput {
  unlocked: UnlockedWallet;
  network: NetworkConfig;
  to: string;
  /** Amount in native units (e.g. "0.01" ETH). */
  amount: string;
}

export interface SendTxResult {
  hash: string;
  explorerUrl: string;
}

export async function sendNativeTransaction(
  input: SendTxInput,
): Promise<SendTxResult> {
  const { unlocked, network, to, amount } = input;
  if (!isAddress(to)) throw new Error("Invalid recipient address");
  const provider = getProvider(network);
  const signer = unlocked.signer.connect(provider);
  const tx = await signer.sendTransaction({
    to,
    value: parseEther(amount),
  });
  return {
    hash: tx.hash,
    explorerUrl: `${network.explorerUrl}/tx/${tx.hash}`,
  };
}

export interface GasEstimate {
  gasLimit: string;
  gasPriceGwei: string;
  estimatedFeeNative: string;
}

export async function estimateNativeTransferFee(
  from: string,
  to: string,
  amount: string,
  net: NetworkConfig,
): Promise<GasEstimate> {
  const provider = getProvider(net);
  const value = parseEther(amount || "0");
  const [gasLimit, fee] = await Promise.all([
    provider.estimateGas({ from, to, value }).catch(() => 21000n),
    provider.getFeeData(),
  ]);
  const gasPrice = fee.maxFeePerGas ?? fee.gasPrice ?? 0n;
  const totalWei = gasLimit * gasPrice;
  return {
    gasLimit: gasLimit.toString(),
    gasPriceGwei: formatUnits(gasPrice, "gwei"),
    estimatedFeeNative: formatUnits(totalWei, net.decimals),
  };
}

export function shortenAddress(addr: string, chars = 4): string {
  if (!addr) return "";
  if (addr.length <= chars * 2 + 2) return addr;
  return `${addr.slice(0, 2 + chars)}…${addr.slice(-chars)}`;
}

export { formatEther, parseEther, parseUnits, formatUnits };
