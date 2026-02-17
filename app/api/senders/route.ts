import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/db";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const senders = await prisma.sender.findMany({
    where: { userId: session.user.id },
    include: {
      connection: { include: { provider: true } },
    },
  });

  return NextResponse.json(senders);
}
