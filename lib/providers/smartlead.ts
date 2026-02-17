/**
 * Smartlead adapter - API key auth
 * TODO: Smartlead docs - https://helpcenter.smartlead.ai/en/articles/125-full-api-documentation
 * Sender listing: API may have email-accounts endpoint. Currently mocked.
 */

import type { ProviderAdapter, Sender } from "./types";

const SMARTLEAD_BASE = "https://server.smartlead.ai/api/v1";

export const SmartleadAdapter: ProviderAdapter = {
  providerId: "smartlead",
  authType: "api_key",

  async connect(input) {
    if (!input.apiKey) throw new Error("API key required");
    return {
      providerId: "smartlead",
      authType: "api_key",
      accessToken: input.apiKey,
      meta: {},
    };
  },

  async healthCheck(connection) {
    try {
      // Smartlead: check API validity - e.g. GET /email-accounts or campaigns
      const res = await fetch(`${SMARTLEAD_BASE}/campaigns?api_key=${connection.accessToken}`);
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
      return getMockSenders("smartlead");
    }

    try {
      // Smartlead: GET /email-accounts - TODO verify exact endpoint from docs
      const res = await fetch(`${SMARTLEAD_BASE}/email-accounts?api_key=${connection.accessToken}`);
      if (!res.ok) {
        // Fallback to mock if endpoint not available
        return getMockSenders("smartlead");
      }
      const data = await res.json();
      // Parse response - structure may vary
      if (Array.isArray(data)) {
        return data.map((a: { id?: string; email?: string; name?: string }) => ({
          providerSenderId: String(a.id ?? a.email ?? ""),
          email: a.email ?? "",
          displayName: a.name,
          domain: (a.email ?? "").split("@")[1] ?? "",
        }));
      }
      if (data?.email_accounts) {
        return (data.email_accounts as Array<{ id?: string; email?: string; name?: string }>).map(
          (a) => ({
            providerSenderId: String(a.id ?? a.email ?? ""),
            email: a.email ?? "",
            displayName: a.name,
            domain: (a.email ?? "").split("@")[1] ?? "",
          })
        );
      }
      return getMockSenders("smartlead");
    } catch {
      return getMockSenders("smartlead");
    }
  },
};

function getMockSenders(provider: string): Sender[] {
  return [
    {
      providerSenderId: `${provider}-1`,
      email: "sales@example.com",
      displayName: "Sales Team",
      domain: "example.com",
    },
    {
      providerSenderId: `${provider}-2`,
      email: "outreach@company.io",
      displayName: "Outreach",
      domain: "company.io",
    },
  ];
}
