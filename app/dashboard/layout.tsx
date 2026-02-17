import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/auth";
import { DashboardNav } from "@/components/dashboard-nav";
import Link from "next/link";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  if (!session) {
    redirect("/");
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-violet-950 to-slate-950">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-violet-600/10 via-transparent to-transparent" />
      <header className="relative z-10 border-b border-white/10 backdrop-blur-xl">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link
            href="/dashboard"
            className="text-xl font-bold bg-gradient-to-r from-violet-300 to-fuchsia-300 bg-clip-text text-transparent"
          >
            Deliverability Checkup
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-sm text-white/70">{session.user?.email}</span>
            <a
              href="/api/auth/signout"
              className="text-sm text-white/60 hover:text-white transition-colors"
            >
              Sign out
            </a>
          </div>
        </div>
      </header>
      <div className="relative z-10 container mx-auto px-4 py-8">
        <DashboardNav />
        {children}
      </div>
    </div>
  );
}
