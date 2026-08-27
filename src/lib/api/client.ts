/**
 * The single seam between this frontend and the outside world.
 *
 * The app runs on mock data (src/lib/api/mock/) — that is still the only
 * source for sign-in, the doctor portal and the patient list, because the
 * transaction spec covers none of them.
 *
 * What IS specified is the outbound transaction: when a user finishes the
 * assessment, the completed survey goes to LEXTECH. Set both env vars below to
 * turn that on; leave either unset and the payload is built and logged instead
 * of sent, so the exact JSON can be inspected without a live key.
 *
 * UI code must never import from ./rest, ./mock or ./transaction directly.
 * Go through ./hooks, which go through here.
 */

import { createMockClient } from "./mock/client";
import { createTransactionSender, type TransactionSender } from "./rest/client";
import type { ApiClient } from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const CKP_API_KEY = process.env.NEXT_PUBLIC_CKP_API_KEY;

/**
 * Live only when a base URL AND a key are both present.
 *
 * ⚠️ NEXT_PUBLIC_* is inlined into the browser bundle, so this key is readable
 * by anyone who opens DevTools. Acceptable for a demo key; a production key
 * belongs behind a server route that holds the secret and proxies the call.
 */
export const transactionSender: TransactionSender | null =
  API_URL && CKP_API_KEY ? createTransactionSender(API_URL, CKP_API_KEY) : null;

export const IS_MOCK_MODE = transactionSender === null;

export const api: ApiClient = createMockClient();
