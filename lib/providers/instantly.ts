/**
 * Instantly adapter - API key auth
 * TODO: Instantly docs - https://developer.instantly.ai/
 * Sender listing: accounts endpoint. Currently mocked.
 */

import type { ProviderAdapter, Sender } from "./types";

const INSTANTLY_BASE = "https://api.instantly.ai/api/v2";

export const InstantlyAdapter: ProviderAdapter = {
  providerId: "instantly",
  authType: "api_key",

  async connect(input) {
    if (!input.apiKey) throw new Error("API key required");
    return {
      providerId: "instantly",
      authType: "api_key",
      accessToken: input.apiKey,
      meta: {},
    };
  },

  async healthCheck(connection) {
    try {
      const res = await fetch(`${INSTANTLY_BASE}/account/read?api_key=${connection.accessToken}`);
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
      return getMockSenders("instantly");
    }

    try {
      // Instantly: accounts list - TODO verify endpoint
      const res = await fetch(`${INSTANTLY_BASE}/account/list?api_key=${connection.accessToken}`);
      if (!res.ok) {
        return getMockSenders("instantly");
      }
      const data = await res.json();
      if (Array.isArray(data)) {
        return data.map((a: { id?: string; email?: string; name?: string }) => ({
          providerSenderId: String(a.id ?? a.email ?? ""),
          email: a.email ?? "",
          displayName: a.name,
          domain: (a.email ?? "").split("@")[1] ?? "",
        }));
      }
      if (data?.accounts) {
        return (data.accounts as Array<{ id?: string; email?: string; name?: string }>).map(
          (a) => ({
            providerSenderId: String(a.id ?? a.email ?? ""),
            email: a.email ?? "",
            displayName: a.name,
            domain: (a.email ?? "").split("@")[1] ?? "",
          })
        );
      }
      return getMockSenders("instantly");
    } catch {
      return getMockSenders("instantly");
    }
  },
};

function getMockSenders(provider: string): Sender[] {
  return [
    {
      providerSenderId: `${provider}-1`,
      email: "hi@startup.co",
      displayName: "Main",
      domain: "startup.co",
    },
    {
      providerSenderId: `${provider}-2`,
      email: "outbound@startup.co",
      displayName: "Outbound",
      domain: "startup.co",
    },
  ];
}
