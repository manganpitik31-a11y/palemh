/**
 * Etherscan-compatible explorer API client for transaction history.
 * Works with Etherscan, BscScan, Polygonscan, etc.
 */

import { type NetworkConfig } from "./network";

export interface ExplorerTx {
  hash: string;
  from: string;
  to: string;
  value: string;
  timeStamp: string;
  blockNumber: string;
  isError: string;
  gasUsed: string;
  gasPrice: string;
}

interface RawResponse {
  status: string;
  message: string;
  result: ExplorerTx[] | string;
}

export async function fetchTxList(
  address: string,
  net: NetworkConfig,
  apiKey: string | undefined,
  options: { page?: number; offset?: number } = {},
): Promise<ExplorerTx[]> {
  const { page = 1, offset = 25 } = options;
  const params = new URLSearchParams({
    module: "account",
    action: "txlist",
    address,
    startblock: "0",
    endblock: "99999999",
    page: page.toString(),
    offset: offset.toString(),
    sort: "desc",
  });
  if (apiKey) params.set("apikey", apiKey);
  const url = `${net.explorerApiUrl}?${params.toString()}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Explorer API error: ${res.status}`);
  const data = (await res.json()) as RawResponse;
  if (data.status !== "1") {
    // Status "0" with message "No transactions found" is normal.
    if (typeof data.result === "string" && /no transactions/i.test(data.message)) {
      return [];
    }
    if (typeof data.result === "string") {
      throw new Error(data.result || data.message || "Explorer error");
    }
  }
  return Array.isArray(data.result) ? data.result : [];
}
