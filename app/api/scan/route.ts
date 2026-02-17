import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/db";
import { scanDomain } from "@/lib/scan/deliverability";

// GET: list scans for current user
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const scans = await prisma.scan.findMany({
    where: { userId: session.user.id },
    orderBy: { startedAt: "desc" },
    take: 20,
  });

  return NextResponse.json(scans);
}

// POST: run new scan
export async function POST() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const purchase = await prisma.purchase.findFirst({
    where: {
      userId: session.user.id,
      status: "paid",
      scans: { none: {} },
    },
    orderBy: { createdAt: "desc" },
  });

  if (!purchase) {
    return NextResponse.json(
      { error: "No paid purchase found. Pay first." },
      { status: 400 }
    );
  }

  const selectedSenders = await prisma.sender.findMany({
    where: {
      userId: session.user.id,
      selectedForScan: true,
    },
  });

  if (selectedSenders.length === 0) {
    return NextResponse.json(
      { error: "No senders selected for scan" },
      { status: 400 }
    );
  }

  const scan = await prisma.scan.create({
    data: {
      userId: session.user.id,
      purchaseId: purchase.id,
      status: "running",
      startedAt: new Date(),
    },
  });

  (async () => {
    const results: Awaited<ReturnType<typeof scanDomain>>[] = [];
    const domains = Array.from(new Set(selectedSenders.map((s) => s.domain)));

    for (const domain of domains) {
      try {
        const result = await scanDomain(domain);
        results.push(result);
      } catch (e) {
        results.push({
          domain,
          spf: { present: false, score: 0 },
          dmarc: { present: false, score: 0 },
          mx: { present: false, score: 0 },
          dkim: { heuristicPresent: false, score: 0, note: (e as Error).message },
          totalScore: 0,
          grade: "F",
          recommendations: ["Scan failed: " + (e as Error).message],
        });
      }
    }

    await prisma.scan.update({
      where: { id: scan.id },
      data: {
        status: "completed",
        finishedAt: new Date(),
        results: results as object,
      },
    });
  })();

  return NextResponse.json({
    scanId: scan.id,
    status: "running",
    message: "Scan started. Results will appear shortly.",
  });
}
