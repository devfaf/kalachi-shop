import { NextResponse } from "next/server";
import { z } from "zod";

import { getCurrentUserRole } from "@/lib/auth";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUSES,
} from "@/lib/orderStatus";
import { updateOrderStatus } from "@/lib/orders";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const updateOrderStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES),
});

export async function PATCH(request: Request, { params }: RouteContext) {
  const role = await getCurrentUserRole();

  if (role !== "ADMIN") {
    return NextResponse.json(
      { error: "شما اجازه انجام این عملیات را ندارید." },
      { status: 403 }
    );
  }

  try {
    const { id } = await params;
    const body = await request.json().catch(() => null);
    const validation = updateOrderStatusSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "وضعیت سفارش معتبر نیست." },
        { status: 400 }
      );
    }

    const nextStatus = validation.data.status;
    const result = await updateOrderStatus(id, nextStatus);

    if (!result.ok) {
      if (result.reason === "not_found") {
        return NextResponse.json(
          { error: "سفارش موردنظر پیدا نشد." },
          { status: 404 }
        );
      }

      const currentStatusLabel = result.currentStatus
        ? ORDER_STATUS_LABELS[result.currentStatus]
        : "نامشخص";

      return NextResponse.json(
        {
          error: `تغییر وضعیت سفارش از «${currentStatusLabel}» به «${ORDER_STATUS_LABELS[nextStatus]}» مجاز نیست.`,
        },
        { status: 409 }
      );
    }

    return NextResponse.json({
      id,
      status: nextStatus,
    });
  } catch (error) {
    console.error("Failed to update order status:", error);

    return NextResponse.json(
      { error: "تغییر وضعیت سفارش ناموفق بود." },
      { status: 500 }
    );
  }
}
