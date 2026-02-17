/**
 * Mock adapters for demo/testing.
 * Use when USE_MOCK_SENDERS=true or for providers without real API.
 */

import type { ProviderAdapter, Sender } from "./types";

const mockSendersA: Sender[] = [
  { providerSenderId: "mocka-1", email: "demo1@mocka.io", displayName: "Demo 1", domain: "mocka.io" },
  { providerSenderId: "mocka-2", email: "demo2@mocka.io", displayName: "Demo 2", domain: "mocka.io" },
];

const mockSendersB: Sender[] = [
  { providerSenderId: "mockb-1", email: "test1@mockb.com", displayName: "Test 1", domain: "mockb.com" },
  { providerSenderId: "mockb-2", email: "test2@mockb.com", displayName: "Test 2", domain: "mockb.com" },
];

export const MockAdapterA: ProviderAdapter = {
  providerId: "mock-provider-a",
  authType: "api_key",

  async connect(input) {
    if (!input.apiKey) throw new Error("API key required");
    return {
      providerId: "mock-provider-a",
      authType: "api_key",
      accessToken: input.apiKey,
    };
  },

  async healthCheck() {
    return { ok: true };
  },

  async listSenders() {
    return mockSendersA;
  },
};

export const MockAdapterB: ProviderAdapter = {
  providerId: "mock-provider-b",
  authType: "api_key",

  async connect(input) {
    if (!input.apiKey) throw new Error("API key required");
    return {
      providerId: "mock-provider-b",
      authType: "api_key",
      accessToken: input.apiKey,
    };
  },

  async healthCheck() {
    return { ok: true };
  },

  async listSenders() {
    return mockSendersB;
  },
};
