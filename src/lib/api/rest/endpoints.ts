export type Method = "GET" | "POST" | "PATCH";

export type Endpoint = { method: Method; path: string };

export const ENDPOINTS = {
  transaction: {
    send: { method: "POST", path: "/v1/interactions" },
  },
} as const satisfies Record<string, Record<string, Endpoint>>;

export const CKP_PROJECT_HEADER = "X-CKP-Project";
export const CKP_PROJECT = "huangjao";

// =============================================================
// AWAITING SPEC — no endpoints exist for these yet
// =============================================================
//
// Guessed from the tRPC routers this frontend was split out of. NOT a
// documented API — every path below is a placeholder. These operations run on
// the mock (src/lib/api/mock/) until a real spec arrives; uncomment and
// correct the paths once it does, then wire them up in ./client.ts.
//
// export const PENDING_ENDPOINTS = {
//   auth: {
//     me: { method: "GET", path: "/me" },
//     login: { method: "POST", path: "/auth/login" },
//     logout: { method: "POST", path: "/auth/logout" },
//     register: { method: "POST", path: "/auth/register" },
//     setPin: { method: "POST", path: "/auth/pin" },
//     selectRole: { method: "PATCH", path: "/me/role" },
//     linkHospitalNumber: { method: "PATCH", path: "/me/hospital-number" },
//   },
//   assessment: {
//     getPages: { method: "GET", path: "/assessments/pages" },
//     // No read-back exists on the transaction API — the app's own history
//     // has nowhere to come from until this is specified.
//     latest: { method: "GET", path: "/assessments/latest" },
//   },
//   doctor: {
//     me: { method: "GET", path: "/doctor/me" },
//     dashboardStats: { method: "GET", path: "/doctor/dashboard-stats" },
//     patients: { method: "GET", path: "/doctor/patients" },
//     hospital: { method: "GET", path: "/doctor/hospital" },
//   },
// } as const;
