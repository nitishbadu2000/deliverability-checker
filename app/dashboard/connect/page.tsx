"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Link2, ExternalLink, Loader2 } from "lucide-react";

interface Provider {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  authType: string;
  docsUrl: string | null;
  description: string | null;
}

interface Connection {
  id: string;
  providerId: string;
  provider: Provider;
  hasToken: boolean;
  createdAt: string;
}

export default function ConnectPage() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiKey, setApiKey] = useState("");
  const [connecting, setConnecting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/providers").then((r) => r.json()),
      fetch("/api/connections").then((r) => r.json()),
    ])
      .then(([p, c]) => {
        setProviders(p);
        setConnections(c);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleConnect = async (slug: string) => {
    setConnecting(slug);
    setError(null);
    try {
      const res = await fetch("/api/connections/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ providerSlug: slug, apiKey }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Connection failed");
      setApiKey("");
      const conns = await fetch("/api/connections").then((r) => r.json());
      setConnections(conns);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setConnecting(null);
    }
  };

  const handleDisconnect = async (id: string) => {
    await fetch(`/api/connections/${id}/disconnect`, { method: "POST" });
    const conns = await fetch("/api/connections").then((r) => r.json());
    setConnections(conns);
  };

  if (loading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {Array.from({ length: 20 }).map((_, i) => (
          <div
            key={i}
            className="h-40 rounded-2xl bg-white/5 animate-pulse"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white">Connect Providers</h2>
        <p className="text-white/60 mt-1">
          Link your outbound sequencers. API key only — no passwords stored.
        </p>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {providers.map((provider, i) => {
          const conn = connections.find(
            (c) => c.provider?.slug === provider.slug && c.hasToken
          );
          const isConnected = !!conn;
          const supportsApiKey = provider.authType === "api_key";

          return (
            <motion.div
              key={provider.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.02 }}
            >
              <Card className="glass hover:border-violet-500/30 transition-all overflow-hidden">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center">
                      <Link2 className="h-5 w-5 text-violet-400" />
                    </div>
                    {isConnected && (
                      <span className="text-xs px-2 py-1 rounded-full bg-emerald-500/20 text-emerald-400">
                        Connected
                      </span>
                    )}
                  </div>
                  <CardTitle className="text-base">{provider.name}</CardTitle>
                  <CardDescription className="text-xs line-clamp-2">
                    {provider.description || provider.slug}
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-0 flex flex-col gap-2">
                  {supportsApiKey ? (
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button
                          variant={isConnected ? "secondary" : "default"}
                          size="sm"
                          className="w-full"
                        >
                          {isConnected ? "Reconnect" : "Connect"}
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Connect {provider.name}</DialogTitle>
                          <DialogDescription>
                            Enter your API key. It will be encrypted and never
                            shared.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <Input
                            type="password"
                            placeholder="API Key"
                            value={apiKey}
                            onChange={(e) => setApiKey(e.target.value)}
                          />
                          {error && (
                            <p className="text-sm text-red-400">{error}</p>
                          )}
                          {provider.docsUrl && (
                            <a
                              href={provider.docsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-sm text-violet-400 hover:underline flex items-center gap-1"
                            >
                              <ExternalLink className="h-3 w-3" />
                              API docs
                            </a>
                          )}
                        </div>
                        <DialogFooter>
                          <Button
                            onClick={() => handleConnect(provider.slug)}
                            disabled={!apiKey || connecting === provider.slug}
                          >
                            {connecting === provider.slug ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              "Connect"
                            )}
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  ) : (
                    <Button variant="outline" size="sm" disabled>
                      {provider.authType} (Coming soon)
                    </Button>
                  )}
                  {isConnected && conn && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-400 hover:text-red-300"
                      onClick={() => handleDisconnect(conn.id)}
                    >
                      Disconnect
                    </Button>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
