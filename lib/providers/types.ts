/**
 * Provider adapter interface.
 * Supports API key and OAuth auth types.
 * No passwords ever.
 */

export type AuthType = "api_key" | "oauth_nango" | "oauth_custom";

export interface ProviderConnection {
  providerId: string;
  authType: AuthType;
  accessToken?: string;
  refreshToken?: string;
  meta?: Record<string, unknown>;
}

export interface Sender {
  providerSenderId: string;
  email: string;
  displayName?: string;
  domain: string;
}

export interface ProviderAdapter {
  providerId: string;
  authType: AuthType;
  connect(input: {
    apiKey?: string;
    accessToken?: string;
    refreshToken?: string;
  }): Promise<ProviderConnection>;
  listSenders(connection: ProviderConnection): Promise<Sender[]>;
  healthCheck(connection: ProviderConnection): Promise<{
    ok: boolean;
    message?: string;
  }>;
}
