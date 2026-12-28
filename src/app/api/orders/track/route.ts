import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
    try {
        const orderId = request.nextUrl.searchParams.get("orderId")?.trim() ?? "";
        const email = request.nextUrl.searchParams.get("email")?.trim() ?? "";

        if (!orderId || !email) {
            return NextResponse.json(
                { error: "شماره سفارش و ایمیل را وارد کنید." },
                { status: 400 }
            );
        }

        if (orderId.length > 100 || email.length > 254) {
            return NextResponse.json(
                { error: "اطلاعات واردشده معتبر نیست." },
                { status: 400 }
            );
        }

        const order = await prisma.order.findFirst({
            where: {
                id: orderId,
                user: {
                    email: {
                        equals: email,
                        mode: "insensitive",
                    },
                },
            },
            select: {
                id: true,
                status: true,
                total: true,
                createdAt: true,
                items: {
                    select: {
                        id: true,
                        quantity: true,
                        price: true,
                        product: {
                            select: {
                                persianName: true,
                                slug: true,
                            },
                        },
                    },
                },
            },
        });

        if (!order) {
            return NextResponse.json(
                { error: "سفارشی با این مشخصات پیدا نشد." },
                { status: 404 }
            );
        }

        return NextResponse.json({
            order: {
                ...order,
                createdAt: order.createdAt.toISOString(),
            },
        });
    } catch (error) {
        console.error("Track order error:", error);

        return NextResponse.json(
            { error: "بررسی وضعیت سفارش ناموفق بود." },
            { status: 500 }
        );
    }
}
