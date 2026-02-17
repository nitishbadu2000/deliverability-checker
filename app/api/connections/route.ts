import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/db";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const connections = await prisma.providerConnection.findMany({
    where: { userId: session.user.id },
    include: { provider: true },
  });

  // Do not expose encrypted tokens
  return NextResponse.json(
    connections.map((c) => ({
      id: c.id,
      providerId: c.providerId,
      provider: c.provider,
      authType: c.authType,
      createdAt: c.createdAt,
      hasToken: !!c.encryptedToken,
    }))
  );
}
