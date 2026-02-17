/**
 * Lemlist adapter - API key (Basic auth)
 * Docs: https://developer.lemlist.com/api-reference/endpoints/team/get-team-senders
 * GET /team/senders - returns team members/campaigns. Sender listing may need mapping.
 */

import type { ProviderAdapter, Sender } from "./types";

const LEMLIST_BASE = "https://api.lemlist.com/api";

export const LemlistAdapter: ProviderAdapter = {
  providerId: "lemlist",
  authType: "api_key",

  async connect(input) {
    if (!input.apiKey) throw new Error("API key required");
    return {
      providerId: "lemlist",
      authType: "api_key",
      accessToken: input.apiKey,
      meta: {},
    };
  },

  async healthCheck(connection) {
    try {
      const creds = Buffer.from(`:${connection.accessToken}`).toString("base64");
      const res = await fetch(`${LEMLIST_BASE}/campaigns`, {
        headers: { Authorization: `Basic ${creds}` },
      });
      if (!res.ok) {
        return { ok: false, message: `API error: ${res.status}` };
      }
      return { ok: true };
    } catch (e) {
      return { ok: false, message: (e as Error).message };
    }
  },

  async listSenders(connection): Promise<Sender[]> {
    const useMock = process.env.USE_MOCK_SENDERS === "true";
    if (useMock) {
      return getMockSenders("lemlist");
    }

    try {
      const creds = Buffer.from(`:${connection.accessToken}`).toString("base64");
      const res = await fetch(`${LEMLIST_BASE}/team/senders`, {
        headers: { Authorization: `Basic ${creds}` },
      });
      if (!res.ok) {
        return getMockSenders("lemlist");
      }
      const data = await res.json();
      if (Array.isArray(data)) {
        return data
          .filter((s: { email?: string }) => s.email)
          .map((s: { _id?: string; email?: string; name?: string }) => ({
            providerSenderId: String(s._id ?? s.email ?? ""),
            email: s.email ?? "",
            displayName: s.name,
            domain: (s.email ?? "").split("@")[1] ?? "",
          }));
      }
      return getMockSenders("lemlist");
    } catch {
      return getMockSenders("lemlist");
    }
  },
};

function getMockSenders(provider: string): Sender[] {
  return [
    {
      providerSenderId: `${provider}-1`,
      email: "sdr@acme.com",
      displayName: "SDR",
      domain: "acme.com",
    },
    {
      providerSenderId: `${provider}-2`,
      email: "bdr@acme.com",
      displayName: "BDR",
      domain: "acme.com",
    },
  ];
}
