import { NextResponse } from "next/server";
import { z } from "zod";

import { getCurrentUserRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const updateOfferProductSchema = z.object({
  productId: z.string().min(1).max(100),
  isAmazingOffer: z.boolean(),
});

export async function PATCH(request: Request) {
  const role = await getCurrentUserRole();

  if (role !== "ADMIN") {
    return NextResponse.json(
      { error: "شما اجازه انجام این عملیات را ندارید." },
      { status: 403 }
    );
  }

  try {
    const body = await request.json().catch(() => null);
    const validation = updateOfferProductSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "اطلاعات محصول معتبر نیست." },
        { status: 400 }
      );
    }

    const { productId, isAmazingOffer } = validation.data;

    const existingProduct = await prisma.product.findUnique({
      where: { id: productId },
      select: { id: true },
    });

    if (!existingProduct) {
      return NextResponse.json(
        { error: "محصول موردنظر پیدا نشد." },
        { status: 404 }
      );
    }

    const product = await prisma.product.update({
      where: { id: productId },
      data: { isAmazingOffer },
      select: {
        id: true,
        isAmazingOffer: true,
      },
    });

    return NextResponse.json(product);
  } catch (error) {
    console.error("Failed to update amazing offer product:", error);

    return NextResponse.json(
      { error: "به‌روزرسانی محصول شگفت‌انگیز ناموفق بود." },
      { status: 500 }
    );
  }
}
