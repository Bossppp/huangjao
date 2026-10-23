/**
 * In-browser implementation of ApiClient.
 *
 * There is nothing to fake any more: the questionnaire is static config and
 * scoring runs through the real engine, so this client and a real backend
 * would give the same verdict for the same answers. What it stands in for is
 * the outbound transaction — see `sendTransaction`.
 */

import { assessmentConfig, toClientPages } from "@/lib/assessment/config";
import { computeVerdict } from "@/lib/assessment/engine";
import type { Respondent } from "@/lib/validation/respondent";
import type { ApiClient, AssessmentAnswer, SubmitInput } from "../types";
import { loadThaiAddress } from "@/lib/address";
import type { RiskGroupId } from "@/lib/assessment/risk-groups";
import { buildTransactionEnvelope } from "../transaction/payload";

/** Enough delay for loading states to actually render. */
const LATENCY_MS = 200;

function delay<T>(value: T): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), LATENCY_MS));
}

/**
 * The completed survey goes to LEXTECH as one transaction.
 *
 * With no key configured the envelope is logged instead of sent, so the wire
 * format can be checked against the spec from DevTools. A transmission failure
 * is logged and swallowed on purpose: the health worker has the result either
 * way, and losing an analytics event should not fail the screen in front of
 * them.
 */
async function sendTransaction(
  respondent: Respondent,
  riskGroups: RiskGroupId[],
  answers: AssessmentAnswer[],
  completedAt: Date,
): Promise<void> {
  let envelope;
  try {
    // The address data is already loaded — the form could not have been
    // filled in without it — so this resolves at once.
    const address = await loadThaiAddress();
    envelope = buildTransactionEnvelope({ respondent, riskGroups, address, answers, completedAt });
  } catch (error) {
    // A build failure means our own data is wrong (an unmapped question) —
    // worth shouting about, since the server would just answer 422.
    console.error("[transaction] failed to build payload", error);
    return;
  }

  const { transactionSender } = await import("../client");

  if (!transactionSender) {
    console.info(
      "[transaction] not sent (no NEXT_PUBLIC_API_URL / NEXT_PUBLIC_CKP_API_KEY).\n" +
        "Payload that would be POSTed to /v1/interactions:\n" +
        JSON.stringify(envelope, null, 2),
    );
    return;
  }

  try {
    const response = await transactionSender.send(envelope);
    console.info(
      "[transaction] accepted",
      response.requestId,
      "\n" + JSON.stringify(response, null, 2),
    );
  } catch (error) {
    console.error("[transaction] send failed", error);
  }
}

export function createMockClient(): ApiClient {
  return {
    assessment: {
      async getPages() {
        return delay({ pages: toClientPages(assessmentConfig) });
      },

      async submit(input: SubmitInput) {
        const verdict = computeVerdict(input.answers);
        const submittedAt = new Date();

        // Built here rather than in the REST layer so the exact payload is
        // produced — and inspectable — whether or not a live key is configured.
        await sendTransaction(input.respondent, input.riskGroups, input.answers, submittedAt);

        return delay({ ...verdict, submittedAt });
      },
    },
  };
}
