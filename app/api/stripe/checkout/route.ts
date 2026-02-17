import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import Stripe from "stripe";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/db";
import { PRICE_PER_SENDER_CENTS } from "@/lib/utils";

function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY is not set");
  return new Stripe(key);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { senderCount } = await req.json();
  if (typeof senderCount !== "number" || senderCount < 1) {
    return NextResponse.json(
      { error: "Invalid sender count" },
      { status: 400 }
    );
  }

  const amountCents = senderCount * PRICE_PER_SENDER_CENTS;
  const origin = process.env.NEXTAUTH_URL ?? "http://localhost:3000";

  const stripe = getStripe();
  const checkoutSession = await stripe.checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    line_items: [
      {
        price_data: {
          currency: "usd",
          product_data: {
            name: "Deliverability Scan",
            description: `${senderCount} sender(s) @ $0.10 each`,
            images: [],
          },
          unit_amount: PRICE_PER_SENDER_CENTS,
        },
        quantity: senderCount,
      },
    ],
    success_url: `${origin}/dashboard?checkout=success`,
    cancel_url: `${origin}/dashboard/senders?checkout=cancelled`,
    metadata: {
      userId: session.user.id,
      senderCount: String(senderCount),
    },
  });

  await prisma.purchase.create({
    data: {
      userId: session.user.id,
      amount: amountCents,
      senderCount,
      status: "pending",
      stripeSessionId: checkoutSession.id,
    },
  });

  return NextResponse.json({
    url: checkoutSession.url,
    sessionId: checkoutSession.id,
  });
}
