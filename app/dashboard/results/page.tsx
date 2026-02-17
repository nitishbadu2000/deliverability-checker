"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart3, RefreshCw, Play, CheckCircle2, AlertCircle } from "lucide-react";

interface ScanResult {
  domain: string;
  spf: { present: boolean; score: number; raw?: string; fix?: string };
  dmarc: { present: boolean; policy?: string; score: number; raw?: string; fix?: string };
  mx: { present: boolean; score: number; hosts?: string[]; fix?: string };
  dkim: { heuristicPresent: boolean; score: number; note: string };
  totalScore: number;
  grade: "A" | "B" | "C" | "D" | "F";
  recommendations: string[];
}

interface Scan {
  id: string;
  status: string;
  startedAt: string | null;
  finishedAt: string | null;
  results: ScanResult[] | null;
}

export default function ResultsPage() {
  const [scans, setScans] = useState<Scan[]>([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    loadScans();
  }, []);

  async function loadScans() {
    // We don't have a list endpoint yet - create one
    const res = await fetch("/api/scan");
    if (res.ok) {
      const data = await res.json();
      setScans(Array.isArray(data) ? data : data.scans ? data.scans : []);
    }
    setLoading(false);
  }

  async function runScan() {
    setRunning(true);
    try {
      const res = await fetch("/api/scan", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Scan failed");
      if (data.scanId) {
        // Poll for results
        const poll = async () => {
          const r = await fetch(`/api/scan/${data.scanId}`);
          const s = await r.json();
          if (s.status === "completed") {
            setScans((prev) => [s, ...prev]);
            return;
          }
          setTimeout(poll, 2000);
        };
        poll();
      }
    } catch (e) {
      alert((e as Error).message);
    } finally {
      setRunning(false);
    }
  }

  const latestScan = scans[0];
  const results = (latestScan?.results as ScanResult[]) ?? [];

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
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Results</h2>
          <p className="text-white/60 mt-1">
            Deliverability scan results: SPF, DMARC, MX, DKIM (heuristic).
          </p>
        </div>
        <Button
          onClick={runScan}
          disabled={running}
        >
          {running ? (
            <RefreshCw className="h-4 w-4 animate-spin" />
          ) : (
            <Play className="h-4 w-4" />
          )}
          <span className="ml-2">Run Scan</span>
        </Button>
      </div>

      {results.length === 0 ? (
        <Card className="glass">
          <CardContent className="py-16 text-center">
            <BarChart3 className="h-16 w-16 text-white/30 mx-auto mb-4" />
            <p className="text-white/70 mb-2">
              No scan results yet.
            </p>
            <p className="text-sm text-white/50 mb-6">
              Select senders, pay & run scan from the Senders tab, then come back here.
            </p>
            <Button asChild>
              <a href="/dashboard/senders">Go to Senders</a>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-4">
            <Card className="glass">
              <CardHeader className="pb-2">
                <CardDescription>Domains Scanned</CardDescription>
                <CardTitle className="text-3xl text-white">{results.length}</CardTitle>
              </CardHeader>
            </Card>
            <Card className="glass">
              <CardHeader className="pb-2">
                <CardDescription>Avg Score</CardDescription>
                <CardTitle className="text-3xl text-white">
                  {results.length > 0
                    ? Math.round(
                        results.reduce((a, r) => a + r.totalScore, 0) / results.length
                      )
                    : 0}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card className="glass">
              <CardHeader className="pb-2">
                <CardDescription>Grade A</CardDescription>
                <CardTitle className="text-3xl text-emerald-400">
                  {results.filter((r) => r.grade === "A").length}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card className="glass">
              <CardHeader className="pb-2">
                <CardDescription>Needs Fix</CardDescription>
                <CardTitle className="text-3xl text-amber-400">
                  {results.filter((r) => r.grade === "D" || r.grade === "F").length}
                </CardTitle>
              </CardHeader>
            </Card>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Per-Domain Results</h3>
            {results.map((r, i) => (
              <motion.div
                key={r.domain}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card className="glass overflow-hidden">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{r.domain}</CardTitle>
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-2xl font-bold ${
                            r.grade === "A"
                              ? "text-emerald-400"
                              : r.grade === "B"
                              ? "text-green-400"
                              : r.grade === "C"
                              ? "text-amber-400"
                              : "text-red-400"
                          }`}
                        >
                          {r.grade}
                        </span>
                        <span className="text-white/60">{r.totalScore}/100</span>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="flex items-center gap-2">
                        {r.spf.present ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        ) : (
                          <AlertCircle className="h-4 w-4 text-amber-400" />
                        )}
                        <span className="text-sm">
                          SPF {r.spf.score}/25
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {r.dmarc.present ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        ) : (
                          <AlertCircle className="h-4 w-4 text-amber-400" />
                        )}
                        <span className="text-sm">
                          DMARC {r.dmarc.score}/25 {r.dmarc.policy && `(${r.dmarc.policy})`}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {r.mx.present ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        ) : (
                          <AlertCircle className="h-4 w-4 text-amber-400" />
                        )}
                        <span className="text-sm">MX {r.mx.score}/25</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {r.dkim.heuristicPresent ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        ) : (
                          <AlertCircle className="h-4 w-4 text-amber-400" />
                        )}
                        <span className="text-sm">DKIM* {r.dkim.score}/25</span>
                      </div>
                    </div>
                    {r.recommendations.length > 0 && (
                      <div>
                        <p className="text-sm font-medium text-white/80 mb-2">
                          Recommendations
                        </p>
                        <ul className="text-sm text-white/60 space-y-1">
                          {r.recommendations.map((rec, j) => (
                            <li key={j}>• {rec}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <p className="text-xs text-white/40">
                      * DKIM: heuristic only. Verify in your DNS per ESP instructions.
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
