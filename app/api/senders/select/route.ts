import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/db";

const selectSchema = z.object({
  senderIds: z.array(z.string()),
  selected: z.boolean(),
});

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = selectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  await prisma.sender.updateMany({
    where: {
      id: { in: parsed.data.senderIds },
      userId: session.user.id,
    },
    data: { selectedForScan: parsed.data.selected },
  });

  return NextResponse.json({ success: true });
}
