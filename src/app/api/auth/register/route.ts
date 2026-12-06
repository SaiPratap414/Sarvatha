import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { getErrorMessage } from "@/lib/utils";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, email, password, role, city, phone, businessName, category, priceRange } = body;

    if (!email || !password || !name) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json({ error: "Email already in use" }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: role || "CUSTOMER",
        city,
        phone,
      },
    });

    if (role === "VENDOR") {
      await prisma.vendorProfile.create({
        data: {
          businessName: businessName || name,
          category: category || "Other",
          priceRange: priceRange || "$",
          userId: user.id,
        },
      });
    }

    return NextResponse.json({ user: { id: user.id, email: user.email, role: user.role } }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: getErrorMessage(error, "Internal Server Error") }, { status: 500 });
  }
}
