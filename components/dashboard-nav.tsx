"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  Link2,
  Mail,
  DollarSign,
  BarChart3,
  BookOpen,
} from "lucide-react";

const tabs = [
  { href: "/dashboard/connect", label: "Connections", icon: Link2 },
  { href: "/dashboard/senders", label: "Senders", icon: Mail },
  { href: "/dashboard/senders", label: "Pricing", icon: DollarSign },
  { href: "/dashboard/results", label: "Results", icon: BarChart3 },
];

export function DashboardNav() {
  const pathname = usePathname();

  return (
    <nav className="flex gap-2 mb-8 overflow-x-auto pb-2">
      {tabs.map((tab) => {
        const isActive =
          pathname === tab.href ||
          (tab.href !== "/dashboard" && pathname.startsWith(tab.href));
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap",
              isActive
                ? "bg-white/15 text-white"
                : "text-white/70 hover:text-white hover:bg-white/5"
            )}
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
          </Link>
        );
      })}
      <Link
        href="/library"
        className={cn(
          "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap text-white/70 hover:text-white hover:bg-white/5"
        )}
      >
        <BookOpen className="h-4 w-4" />
        Sequence Library
      </Link>
    </nav>
  );
}
