// OTP transport — the one seam between this app's frontend and the SMS/OTP
// backend. Today that backend doesn't exist yet, so when no API URL is
// configured we fall back to a local "demo" mode: a random 6-digit code is
// generated and surfaced on screen (via `demoCode`) so the flow is fully
// playable without a phone. Set NEXT_PUBLIC_OTP_API_URL to point at the real
// service and the UI keeps calling sendOtp/verifyOtp unchanged.

const OTP_API_URL = process.env.NEXT_PUBLIC_OTP_API_URL;
// Demo mode is on by default outside production. Deployed demos (no real OTP
// backend yet) can opt in explicitly with NEXT_PUBLIC_OTP_DEMO=true so the
// on-screen code keeps the flow playable without weakening real production.
const DEMO_MODE_ENABLED =
  process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_OTP_DEMO === "true";

export type SendOtpResult = {
  ok: boolean;
  // Present only in demo mode — the code to show the user so they can continue.
  demoCode?: string;
};

// Demo-mode store: phone → the code we last "sent". Lives for the page session.
const demoCodes = new Map<string, string>();

function randomCode(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

// Assumed real-backend contract (confirm when the service exists):
//   POST {OTP_API_URL}/send   body { phone }           → { ok }
//   POST {OTP_API_URL}/verify body { phone, code }      → { ok }
async function post(path: string, body: unknown): Promise<{ ok: boolean }> {
  try {
    const res = await fetch(`${OTP_API_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) return { ok: false };
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean };
    return { ok: data.ok ?? true };
  } catch {
    return { ok: false };
  }
}

export async function sendOtp(phone: string): Promise<SendOtpResult> {
  if (OTP_API_URL) {
    return post("/send", { phone });
  }
  if (!DEMO_MODE_ENABLED) {
    return { ok: false };
  }
  const code = randomCode();
  demoCodes.set(phone, code);
  return { ok: true, demoCode: code };
}

export async function verifyOtp(phone: string, code: string): Promise<{ ok: boolean }> {
  if (OTP_API_URL) {
    return post("/verify", { phone, code });
  }
  if (!DEMO_MODE_ENABLED) {
    return { ok: false };
  }
  return { ok: demoCodes.get(phone) === code };
}
