import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import sequences from "@/data/sequences.json";

export const metadata = {
  title: "Sequence Library | Deliverability Checkup",
  description: "50 cold email sequence archetypes",
};

export default async function LibraryPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-violet-950 to-slate-950">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-violet-600/20 via-transparent to-transparent" />
      <header className="relative z-10 border-b border-white/10 backdrop-blur-xl">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link
            href="/"
            className="text-xl font-bold bg-gradient-to-r from-violet-300 to-fuchsia-300 bg-clip-text text-transparent"
          >
            Deliverability Checkup
          </Link>
          <div className="flex gap-2">
            <Button variant="secondary" asChild>
              <Link href="/">Home</Link>
            </Button>
            <Button asChild>
              <Link href="/api/auth/signin/google?callbackUrl=/dashboard">
                Sign in
              </Link>
            </Button>
          </div>
        </div>
      </header>
      <main className="relative z-10 container mx-auto px-4 py-12">
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-bold text-white mb-4">
            Sequence Library
          </h1>
          <p className="text-lg text-white/70 max-w-2xl mx-auto">
            50 cold email sequence archetypes. Informational only — no sending.
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {(sequences as Array<{
            id: string;
            title: string;
            intent: string;
            steps: string[];
          }>).map((seq) => (
            <Card key={seq.id} className="glass hover:border-violet-500/30 transition-all">
              <CardHeader>
                <CardTitle className="text-lg">{seq.title}</CardTitle>
                <CardDescription>{seq.intent}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-white/60 mb-2">Steps:</p>
                <ul className="text-sm text-white/80 space-y-1">
                  {seq.steps.map((step, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="text-violet-400">{i + 1}.</span>
                      {step}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
}
