import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getActiveAmazingOfferCampaign } from "@/lib/amazingOffers";

export async function GET() {
  try {
    const campaign = await getActiveAmazingOfferCampaign();

    if (!campaign) {
      return NextResponse.json([]);
    }

    const products = await prisma.product.findMany({
      where: {
        isAmazingOffer: true,
      },
      include: {
        images: {
          orderBy: { sortOrder: "asc" },
        },
      },
      orderBy: {
        persianName: "asc",
      },
    });

    return NextResponse.json(products);
  } catch (error) {
    console.error("Failed to fetch amazing offers:", error);

    return NextResponse.json(
      { error: "Failed to fetch amazing offers" },
      { status: 500 }
    );
  }
}
