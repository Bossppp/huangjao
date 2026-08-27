"use client";

// Serwist's registration component is client-only; re-exported here so the
// server layout can import it without carrying the "use client" boundary itself.
export { SerwistProvider } from "@serwist/turbopack/react";
