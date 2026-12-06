import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getErrorMessage } from "@/lib/utils";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const city = searchParams.get("city");

    const where: Prisma.VendorProfileWhereInput = {
      isVerified: true, // Only show verified vendors in marketplace generally, but let's show all for demo
    };

    if (category) {
      where.category = { equals: category, mode: "insensitive" };
    }

    if (city) {
      where.user = {
        city: { equals: city, mode: "insensitive" }
      };
    }

    const vendors = await prisma.vendorProfile.findMany({
      where,
      include: {
        user: {
          select: { name: true, city: true }
        },
        services: true,
        reviews: true,
      },
      orderBy: { businessName: 'asc' },
    });

    return NextResponse.json({ vendors });
  } catch (error) {
    return NextResponse.json({ error: getErrorMessage(error) }, { status: 500 });
  }
}
