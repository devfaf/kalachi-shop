import { NextResponse } from "next/server";

import { getActiveAmazingOfferCampaign } from "@/lib/amazingOffers";

export async function GET() {
  try {
    const campaign = await getActiveAmazingOfferCampaign();

    if (!campaign) {
      return NextResponse.json(null);
    }

    return NextResponse.json(campaign);
  } catch (error) {
    console.error("Failed to fetch amazing offer campaign:", error);

    return NextResponse.json(
      { error: "Failed to fetch campaign" },
      { status: 500 }
    );
  }
}
