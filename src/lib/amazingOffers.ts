import "server-only";

import { prisma } from "@/lib/prisma";

export const AMAZING_OFFER_DURATION_HOURS = [12, 24, 48, 72] as const;

export const DEFAULT_AMAZING_OFFER_DURATION_HOURS = 12;

export type ActiveAmazingOfferCampaign = {
  id: string;
  name: string;
  startsAt: Date;
  endsAt: Date;
  durationHours: number;
  isActive: boolean;
  autoRenew: boolean;
};

export async function getActiveAmazingOfferCampaign(
  now = new Date()
): Promise<ActiveAmazingOfferCampaign | null> {
  let campaign = await prisma.amazingOfferCampaign.findFirst({
    orderBy: { createdAt: "desc" },
  });

  if (!campaign || !campaign.isActive) {
    return null;
  }

  // تمدید خودکار کمپین منقضی‌شده
  if (campaign.endsAt <= now && campaign.autoRenew) {
    const durationMs = campaign.durationHours * 60 * 60 * 1000;

    if (durationMs <= 0) {
      console.error(
        "Invalid campaign duration for auto renew:",
        campaign.durationHours
      );

      return null;
    }

    const elapsedPeriods =
      Math.floor((now.getTime() - campaign.endsAt.getTime()) / durationMs) + 1;

    const nextStartsAt = new Date(
      campaign.endsAt.getTime() + (elapsedPeriods - 1) * durationMs
    );

    const nextEndsAt = new Date(
      campaign.endsAt.getTime() + elapsedPeriods * durationMs
    );

    const updated = await prisma.amazingOfferCampaign.updateMany({
      where: {
        id: campaign.id,
        endsAt: campaign.endsAt,
      },
      data: {
        startsAt: nextStartsAt,
        endsAt: nextEndsAt,
      },
    });

    if (updated.count !== 1) {
      const latestCampaign = await prisma.amazingOfferCampaign.findUnique({
        where: { id: campaign.id },
      });

      if (!latestCampaign) return null;

      campaign = latestCampaign;
    } else {
      campaign = {
        ...campaign,
        startsAt: nextStartsAt,
        endsAt: nextEndsAt,
      };
    }
  }

  // کمپین هنوز شروع نشده یا منقضی شده است
  if (campaign.startsAt > now || campaign.endsAt <= now) {
    return null;
  }

  return {
    id: campaign.id,
    name: campaign.name,
    startsAt: campaign.startsAt,
    endsAt: campaign.endsAt,
    durationHours: campaign.durationHours,
    isActive: campaign.isActive,
    autoRenew: campaign.autoRenew,
  };
}
