import "server-only";

import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import {
  ORDER_STATUS_TRANSITIONS,
  type OrderStatusValue,
} from "@/lib/orderStatus";

async function restoreOrderStock(
  tx: Prisma.TransactionClient,
  orderId: string
) {
  const items = await tx.orderItem.findMany({
    where: { orderId },
    select: {
      productId: true,
      quantity: true,
    },
  });

  for (const item of items) {
    await tx.product.update({
      where: { id: item.productId },
      data: {
        stock: { increment: item.quantity },
      },
    });
  }
}

export async function cancelOrderAndRestoreStock(
  orderId: string,
  allowedStatuses: OrderStatusValue[] = ["PENDING"]
) {
  return prisma.$transaction(async (tx) => {
    const cancelled = await tx.order.updateMany({
      where: {
        id: orderId,
        status: { in: allowedStatuses },
      },
      data: {
        status: "CANCELLED",
      },
    });

    if (cancelled.count !== 1) return false;

    await restoreOrderStock(tx, orderId);

    return true;
  });
}

export type UpdateOrderStatusResult =
  | { ok: true }
  | {
      ok: false;
      reason: "not_found" | "invalid_transition";
      currentStatus?: OrderStatusValue;
    };

export async function updateOrderStatus(
  orderId: string,
  nextStatus: OrderStatusValue
): Promise<UpdateOrderStatusResult> {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      select: {
        id: true,
        status: true,
      },
    });

    if (!order) {
      return { ok: false, reason: "not_found" };
    }

    if (!ORDER_STATUS_TRANSITIONS[order.status].includes(nextStatus)) {
      return {
        ok: false,
        reason: "invalid_transition",
        currentStatus: order.status,
      };
    }

    const updated = await tx.order.updateMany({
      where: {
        id: orderId,
        status: order.status,
      },
      data: {
        status: nextStatus,
      },
    });

    if (updated.count !== 1) {
      const latestOrder = await tx.order.findUnique({
        where: { id: orderId },
        select: { status: true },
      });

      return {
        ok: false,
        reason: "invalid_transition",
        currentStatus: latestOrder?.status,
      };
    }

    if (nextStatus === "CANCELLED") {
      await restoreOrderStock(tx, orderId);
    }

    return { ok: true };
  });
}
