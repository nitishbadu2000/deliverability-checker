import type { ProviderAdapter } from "./types";
import { SmartleadAdapter } from "./smartlead";
import { InstantlyAdapter } from "./instantly";
import { LemlistAdapter } from "./lemlist";
import { MockAdapterA, MockAdapterB } from "./mock";

export const providerAdapters: Record<string, ProviderAdapter> = {
  smartlead: SmartleadAdapter,
  instantly: InstantlyAdapter,
  lemlist: LemlistAdapter,
  "mock-provider-a": MockAdapterA,
  "mock-provider-b": MockAdapterB,
};

export function getAdapter(providerSlug: string): ProviderAdapter | null {
  return providerAdapters[providerSlug] ?? null;
}

export * from "./types";
