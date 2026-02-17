import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/db";
import { decrypt } from "@/lib/encryption";
import { getAdapter } from "@/lib/providers";

const syncSchema = z.object({
  connectionId: z.string(),
});

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = syncSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const conn = await prisma.providerConnection.findFirst({
    where: { id: parsed.data.connectionId, userId: session.user.id },
    include: { provider: true },
  });

  if (!conn) {
    return NextResponse.json({ error: "Connection not found" }, { status: 404 });
  }

  const adapter = getAdapter(conn.provider.slug);
  if (!adapter) {
    return NextResponse.json(
      { error: `Provider ${conn.provider.slug} not supported` },
      { status: 400 }
    );
  }

  const token = decrypt(conn.encryptedToken);
  const providerConn = {
    providerId: conn.provider.slug,
    authType: conn.authType,
    accessToken: token,
    refreshToken: conn.refreshToken ?? undefined,
    meta: (conn.meta as Record<string, unknown>) ?? undefined,
  };

  const senders = await adapter.listSenders(providerConn);

  // Upsert senders
  for (const s of senders) {
    await prisma.sender.upsert({
      where: {
        userId_providerConnectionId_providerSenderId: {
          userId: session.user.id,
          providerConnectionId: conn.id,
          providerSenderId: s.providerSenderId,
        },
      },
      create: {
        userId: session.user.id,
        providerConnectionId: conn.id,
        email: s.email,
        displayName: s.displayName ?? null,
        domain: s.domain,
        providerSenderId: s.providerSenderId,
      },
      update: {
        email: s.email,
        displayName: s.displayName ?? null,
        domain: s.domain,
        status: "active",
      },
    });
  }

  const list = await prisma.sender.findMany({
    where: { userId: session.user.id, providerConnectionId: conn.id },
  });

  return NextResponse.json({ senders: list });
}
