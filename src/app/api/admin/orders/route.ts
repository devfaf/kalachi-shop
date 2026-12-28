import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { getCurrentUserRole } from "@/lib/auth";
import {
  ORDER_STATUSES,
  type OrderStatusValue,
} from "@/lib/orderStatus";

const PAGE_SIZE = 15;

export async function GET(request: NextRequest) {
  const role = await getCurrentUserRole();

  if (role !== "ADMIN" && role !== "DEMO") {
    return NextResponse.json(
      { error: "شما اجازه مشاهده این اطلاعات را ندارید." },
      { status: 403 }
    );
  }

  try {
    const { searchParams } = request.nextUrl;

    const status = searchParams.get("status") ?? "all";
    const q = searchParams.get("q")?.trim() ?? "";
    const pageParam = Number(searchParams.get("page") ?? "1");
    const page =
      Number.isInteger(pageParam) && pageParam > 0 ? pageParam : 1;

    if (
      status !== "all" &&
      !ORDER_STATUSES.includes(status as OrderStatusValue)
    ) {
      return NextResponse.json(
        { error: "وضعیت سفارش معتبر نیست." },
        { status: 400 }
      );
    }

    if (q.length > 100) {
      return NextResponse.json(
        { error: "عبارت جستجو بیش از حد طولانی است." },
        { status: 400 }
      );
    }

    const searchFilter: Prisma.OrderWhereInput = q
      ? {
          OR: [
            { id: { contains: q, mode: "insensitive" } },
            { user: { email: { contains: q, mode: "insensitive" } } },
            { user: { name: { contains: q, mode: "insensitive" } } },
          ],
        }
      : {};

    const where: Prisma.OrderWhereInput = {
      ...searchFilter,
      ...(status !== "all"
        ? { status: status as OrderStatusValue }
        : {}),
    };

    const [orders, total, countsRows] = await Promise.all([
      prisma.order.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
        select: {
          id: true,
          total: true,
          status: true,
          paymentRefId: true,
          createdAt: true,
          user: {
            select: {
              name: true,
              email: true,
            },
          },
          items: {
            select: {
              id: true,
              quantity: true,
              price: true,
              product: {
                select: {
                  id: true,
                  persianName: true,
                  slug: true,
                  images: {
                    take: 1,
                    orderBy: { sortOrder: "asc" },
                    select: { url: true },
                  },
                },
              },
            },
          },
        },
      }),
      prisma.order.count({ where }),
      prisma.order.groupBy({
        by: ["status"],
        where: searchFilter,
        _count: { _all: true },
      }),
    ]);

    const counts: Record<OrderStatusValue, number> = {
      PENDING: 0,
      PROCESSING: 0,
      SHIPPED: 0,
      DELIVERED: 0,
      CANCELLED: 0,
    };

    for (const row of countsRows) {
      counts[row.status] = row._count._all;
    }

    return NextResponse.json({
      orders,
      total,
      page,
      pageSize: PAGE_SIZE,
      totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
      counts,
    });
  } catch (error) {
    console.error("Failed to fetch admin orders:", error);

    return NextResponse.json(
      { error: "دریافت سفارش‌ها ناموفق بود." },
      { status: 500 }
    );
  }
}
