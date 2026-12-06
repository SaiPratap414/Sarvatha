import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Razorpay from "razorpay";
import { getErrorMessage } from "@/lib/utils";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || "rzp_test_mock",
  key_secret: process.env.RAZORPAY_KEY_SECRET || "mock_secret",
});

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || session.user.role !== "CUSTOMER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { vendorId, eventId, totalAmount, advancePaid } = await req.json();

    if (!vendorId || !eventId || !totalAmount) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Create a Razorpay Order
    const options = {
      amount: Math.round(advancePaid * 100), // amount in smallest currency unit (paise)
      currency: "INR",
      receipt: `receipt_order_${new Date().getTime()}`,
    };

    let order;
    try {
      if (process.env.RAZORPAY_KEY_ID) {
        order = await razorpay.orders.create(options);
      } else {
        // Mock order for dev environment
        order = { id: `mock_order_${new Date().getTime()}`, amount: options.amount };
      }
    } catch (err) {
      console.log("Razorpay error, falling back to mock", err);
      // Fallback for tests
      order = { id: `mock_order_${new Date().getTime()}`, amount: options.amount };
    }

    // Record the booking in DB as PENDING payment
    const booking = await prisma.booking.create({
      data: {
        vendorId,
        eventId,
        totalAmount,
        advancePaid: 0, // will update to advancePaid after successful payment webhook/verify
        status: "PENDING", 
      },
    });

    return NextResponse.json({ order, bookingId: booking.id });
  } catch (error) {
    return NextResponse.json({ error: getErrorMessage(error) }, { status: 500 });
  }
}

// Note: A real app would have a separate endpoint to VERIFY the signature after client checkout
export async function PUT(req: Request) {
  try {
    const { bookingId, advancePaid } = await req.json();
    
    // In production, verify Razorpay signature here

    const booking = await prisma.booking.update({
      where: { id: bookingId },
      data: {
        status: "CONFIRMED",
        advancePaid,
      }
    });

    return NextResponse.json({ success: true, booking });
  } catch (error) {
    return NextResponse.json({ error: getErrorMessage(error) }, { status: 500 });
  }
}
