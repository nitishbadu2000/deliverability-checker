import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/db";
import { encrypt } from "@/lib/encryption";
import { getAdapter } from "@/lib/providers";

const connectSchema = z.object({
  providerSlug: z.string(),
  apiKey: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = connectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { providerSlug, apiKey } = parsed.data;
  const adapter = getAdapter(providerSlug);
  if (!adapter) {
    return NextResponse.json(
      { error: `Provider ${providerSlug} not supported` },
      { status: 400 }
    );
  }

  if (adapter.authType === "api_key" && !apiKey) {
    return NextResponse.json(
      { error: "API key required" },
      { status: 400 }
    );
  }

  const provider = await prisma.providerDefinition.findUnique({
    where: { slug: providerSlug },
  });
  if (!provider) {
    return NextResponse.json(
      { error: "Provider not found" },
      { status: 404 }
    );
  }

  try {
    const conn = await adapter.connect({
      apiKey: adapter.authType === "api_key" ? apiKey : undefined,
    });

    const health = await adapter.healthCheck(conn);
    if (!health.ok) {
      return NextResponse.json(
        { error: `Connection failed: ${health.message}` },
        { status: 400 }
      );
    }

    const encryptedToken = encrypt(conn.accessToken ?? apiKey ?? "");

    const existing = await prisma.providerConnection.findUnique({
      where: {
        userId_providerId: {
          userId: session.user.id,
          providerId: provider.id,
        },
      },
    });

    if (existing) {
      await prisma.providerConnection.update({
        where: { id: existing.id },
        data: {
          encryptedToken,
          refreshToken: conn.refreshToken ?? null,
          meta: (conn.meta as object) ?? undefined,
          updatedAt: new Date(),
        },
      });
      return NextResponse.json({ success: true, updated: true });
    }

    await prisma.providerConnection.create({
      data: {
        userId: session.user.id,
        providerId: provider.id,
        authType: conn.authType,
        encryptedToken,
        refreshToken: conn.refreshToken ?? null,
        meta: (conn.meta as object) ?? undefined,
      },
    });

    return NextResponse.json({ success: true });
  } catch (e) {
    console.error("Connection error:", e);
    return NextResponse.json(
      { error: (e as Error).message },
      { status: 500 }
    );
  }
}
