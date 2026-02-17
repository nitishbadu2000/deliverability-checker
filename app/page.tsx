import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/auth";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

export default async function Home() {
  const session = await getServerSession(authOptions);
  if (session) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-violet-950 to-slate-950">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-violet-600/20 via-transparent to-transparent" />
      <div className="relative z-10 container mx-auto px-4 py-16">
        <nav className="flex justify-between items-center mb-24">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-violet-300 to-fuchsia-300 bg-clip-text text-transparent">
            Deliverability Checkup
          </h1>
          <Button asChild size="lg">
            <Link href="/api/auth/signin/google?callbackUrl=/dashboard">
              Sign in with Google
            </Link>
          </Button>
        </nav>

        <div className="text-center max-w-3xl mx-auto space-y-8">
          <h2 className="text-5xl font-bold text-white tracking-tight">
            Check your cold email deliverability
          </h2>
          <p className="text-xl text-white/70">
            Connect your sequencer, select senders, and get actionable SPF, DMARC, MX, and DKIM insights. $0.10 per sender.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Button asChild size="lg">
              <Link href="/api/auth/signin/google?callbackUrl=/dashboard">
                Get Started Free
              </Link>
            </Button>
            <Button variant="secondary" asChild size="lg">
              <Link href="/library">Sequence Library</Link>
            </Button>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mt-24">
          <Card className="glass">
            <CardHeader>
              <CardTitle>Connect</CardTitle>
              <CardDescription>Link Smartlead, Instantly, Lemlist & more</CardDescription>
            </CardHeader>
          </Card>
          <Card className="glass">
            <CardHeader>
              <CardTitle>Pay & Scan</CardTitle>
              <CardDescription>$0.10 per sender, Stripe secure</CardDescription>
            </CardHeader>
          </Card>
          <Card className="glass">
            <CardHeader>
              <CardTitle>Fix</CardTitle>
              <CardDescription>Actionable fixes with transparent scoring</CardDescription>
            </CardHeader>
          </Card>
        </div>
      </div>
    </div>
  );
}
