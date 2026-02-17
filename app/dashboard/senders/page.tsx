"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Mail, RefreshCw, CreditCard, Loader2 } from "lucide-react";
import { PRICE_PER_SENDER_USD } from "@/lib/utils";

interface Sender {
  id: string;
  email: string;
  displayName: string | null;
  domain: string;
  selectedForScan: boolean;
  connection: { provider: { name: string } };
}

interface Connection {
  id: string;
  providerId: string;
  provider: { name: string; slug: string };
  hasToken: boolean;
}

export default function SendersPage() {
  const [senders, setSenders] = useState<Sender[]>([]);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState<string | null>(null);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    try {
      const [sRes, cRes] = await Promise.all([
        fetch("/api/senders"),
        fetch("/api/connections"),
      ]);
      const s = await sRes.json();
      const c = await cRes.json();
      setSenders(s);
      setConnections(c.filter((x: Connection) => x.hasToken));
    } finally {
      setLoading(false);
    }
  }

  async function syncConnection(connectionId: string) {
    setSyncing(connectionId);
    try {
      await fetch("/api/senders/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ connectionId }),
      });
      await load();
    } finally {
      setSyncing(null);
    }
  }

  async function toggleSelection(senderId: string, selected: boolean) {
    setUpdating(true);
    try {
      await fetch("/api/senders/select", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ senderIds: [senderId], selected }),
      });
      setSenders((prev) =>
        prev.map((s) =>
          s.id === senderId ? { ...s, selectedForScan: selected } : s
        )
      );
    } finally {
      setUpdating(false);
    }
  }

  async function selectAll(selected: boolean) {
    const ids = senders.map((s) => s.id);
    setUpdating(true);
    try {
      await fetch("/api/senders/select", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ senderIds: ids, selected }),
      });
      setSenders((prev) =>
        prev.map((s) => ({ ...s, selectedForScan: selected }))
      );
    } finally {
      setUpdating(false);
    }
  }

  async function payAndRun() {
    const count = senders.filter((s) => s.selectedForScan).length;
    if (count < 1) return;
    setCheckoutLoading(true);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ senderCount: count }),
      });
      const data = await res.json();
      if (data.url) window.location.href = data.url;
      else throw new Error(data.error || "Checkout failed");
    } catch (e) {
      alert((e as Error).message);
    } finally {
      setCheckoutLoading(false);
    }
  }

  const selectedCount = senders.filter((s) => s.selectedForScan).length;
  const totalPrice = selectedCount * PRICE_PER_SENDER_USD;

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 bg-white/5 rounded animate-pulse" />
        <div className="h-64 bg-white/5 rounded-2xl animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white">Senders</h2>
        <p className="text-white/60 mt-1">
          Select senders to scan. $0.10 per sender. Pay & run deliverability scan.
        </p>
      </div>

      {connections.length === 0 ? (
        <Card className="glass">
          <CardContent className="py-12 text-center">
            <Mail className="h-12 w-12 text-white/30 mx-auto mb-4" />
            <p className="text-white/70">
              Connect a provider first to import senders.
            </p>
            <Button asChild className="mt-4">
              <a href="/dashboard/connect">Connect Provider</a>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card className="glass">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Import Senders</CardTitle>
                <div className="flex gap-2">
                  {connections.map((c) => (
                    <Button
                      key={c.id}
                      variant="secondary"
                      size="sm"
                      onClick={() => syncConnection(c.id)}
                      disabled={!!syncing}
                    >
                      {syncing === c.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <RefreshCw className="h-4 w-4" />
                      )}
                      <span className="ml-1">{c.provider?.name}</span>
                    </Button>
                  ))}
                </div>
              </div>
              <CardDescription>
                Click sync to pull senders from your connected providers.
              </CardDescription>
            </CardHeader>
          </Card>

          {senders.length > 0 && (
            <Card className="glass overflow-hidden">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Select for Scan</CardTitle>
                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-2 text-sm text-white/70 cursor-pointer">
                      <Checkbox
                        checked={
                          senders.length > 0 &&
                          senders.every((s) => s.selectedForScan)
                        }
                        onCheckedChange={(v) =>
                          selectAll(!!v)
                        }
                      />
                      Select all
                    </label>
                    <span className="text-violet-400 font-medium">
                      {selectedCount} selected = ${totalPrice.toFixed(2)}
                    </span>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-white/10">
                        <th className="text-left py-3 px-4 text-sm text-white/60 font-medium">
                          Include
                        </th>
                        <th className="text-left py-3 px-4 text-sm text-white/60 font-medium">
                          Email
                        </th>
                        <th className="text-left py-3 px-4 text-sm text-white/60 font-medium">
                          Domain
                        </th>
                        <th className="text-left py-3 px-4 text-sm text-white/60 font-medium">
                          Provider
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {senders.map((s) => (
                        <tr
                          key={s.id}
                          className="border-b border-white/5 hover:bg-white/5 transition-colors"
                        >
                          <td className="py-3 px-4">
                            <Checkbox
                              checked={s.selectedForScan}
                              onCheckedChange={(v) =>
                                toggleSelection(s.id, !!v)
                              }
                              disabled={updating}
                            />
                          </td>
                          <td className="py-3 px-4 text-white">{s.email}</td>
                          <td className="py-3 px-4 text-white/70">{s.domain}</td>
                          <td className="py-3 px-4 text-white/60">
                            {s.connection?.provider?.name}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
              <CardContent className="border-t border-white/10">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-lg font-medium text-white">
                      Total: ${totalPrice.toFixed(2)}
                    </p>
                    <p className="text-sm text-white/60">
                      $0.10 per sender
                    </p>
                  </div>
                  <Button
                    size="lg"
                    onClick={payAndRun}
                    disabled={selectedCount < 1 || checkoutLoading}
                  >
                    {checkoutLoading ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <CreditCard className="h-5 w-5" />
                    )}
                    <span className="ml-2">Pay & Run Scan</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
