import { ApiError } from "../types";
import type { TransactionEnvelope, TransactionResponse } from "../transaction/payload";
import { CKP_PROJECT, CKP_PROJECT_HEADER, ENDPOINTS } from "./endpoints";

export type TransactionSender = {
  send(envelope: TransactionEnvelope): Promise<TransactionResponse>;
};

export function createTransactionSender(baseUrl: string, apiKey: string): TransactionSender {
  const root = baseUrl.replace(/\/$/, "");

  return {
    async send(envelope) {
      const endpoint = ENDPOINTS.transaction.send;

      let res: Response;
      try {
        res = await fetch(`${root}${endpoint.path}`, {
          method: endpoint.method,
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
            [CKP_PROJECT_HEADER]: CKP_PROJECT,
          },
          body: JSON.stringify(envelope),
        });
      } catch {
        throw new ApiError(0, "Network request failed");
      }

      const raw = await res.text();
      console.info(`[transaction] HTTP ${res.status}`, raw);

      if (!res.ok) {
        const message = (JSON.parse(raw) as { message?: string })?.message;
        throw new ApiError(res.status, message ?? `Transaction rejected (${res.status})`);
      }
      return JSON.parse(raw) as TransactionResponse;
    },
  };
}

// =============================================================
// AWAITING SPEC — full REST client
// =============================================================
//
// The original draft of this file implemented every ApiClient operation
// (auth, assessment, doctor) against guessed endpoints. None of those exist in
// the transaction spec, so it has been reduced to the transmitter above and
// the rest runs on the mock.
//
// When the remaining API is specified, restore a `createRestClient(baseUrl)`
// here that returns a full ApiClient, uncomment PENDING_ENDPOINTS in
// ./endpoints.ts, and switch on it in ../client.ts. The pieces that will still
// be needed:
//
//   • credentials: "include" on every request, for the session cookie
//   • non-2xx → ApiError(status, message), so existing onError toasts keep
//     working unchanged
//   • date revival: JSON has no Date type, so `onboardedAt`, `submittedAt` and
//     `lastCheckinAt` arrive as ISO strings and must be turned back into Date
//     objects before they reach the UI
