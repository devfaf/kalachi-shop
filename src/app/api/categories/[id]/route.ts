
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserRole } from "@/lib/auth";
type Context = {
    params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, { params }: Context) {
    try {
        const role = await getCurrentUserRole();

        if (role !== "ADMIN") {
            return NextResponse.json(
                { error: "شما اجازه انجام این عملیات را ندارید" },
                { status: 403 }
            );
        }
        const { id } = await params;
        const body = await request.json();

        const name = body.name?.trim();
        const slug = body.slug?.trim();
        const parentId = body.parentId || null;

        if (!name || !slug) {
            return NextResponse.json(
                { error: "نام و اسلاگ الزامی هستند" },
                { status: 400 }
            );
        }

        const current = await prisma.category.findUnique({
            where: { id },
            include: { children: true },
        });

        if (!current) {
            return NextResponse.json(
                { error: "دسته بندی پیدا نشد" },
                { status: 404 }
            );
        }

        if (parentId === id) {
            return NextResponse.json(
                { error: "یک دسته بندی نمی تواند والد خودش باشد" },
                { status: 400 }
            );
        }

        if (parentId) {
            const parent = await prisma.category.findUnique({
                where: { id: parentId },
            });

            if (!parent) {
                return NextResponse.json(
                    { error: "دسته بندی والد پیدا نشد" },
                    { status: 404 }
                );
            }

            let ancestorId: string | null = parent.id;

            while (ancestorId) {
                if (ancestorId === id) {
                    return NextResponse.json(
                        { error: "انتخاب یکی از زیرمجموعه ها به عنوان والد مجاز نیست" },
                        { status: 400 }
                    );
                }

                const ancestor: { parentId: string | null } | null =
                    await prisma.category.findUnique({
                        where: { id: ancestorId },
                        select: { parentId: true },
                    });

                ancestorId = ancestor?.parentId ?? null;
            }
        }

        const category = await prisma.category.update({
            where: { id },
            data: { name, slug, parentId },
        });

        return NextResponse.json(category);
    } catch (error) {
        if (
            error &&
            typeof error === "object" &&
            "code" in error &&
            error.code === "P2002"
        ) {
            return NextResponse.json(
                { error: "این اسلاگ قبلا استفاده شده است" },
                { status: 409 }
            );
        }

        return NextResponse.json(
            { error: "ویرایش دسته بندی ناموفق بود" },
            { status: 500 }
        );
    }
}

export async function DELETE(_: Request, { params }: Context) {
    try {
        const role = await getCurrentUserRole();

        if (role !== "ADMIN") {
            return NextResponse.json(
                { error: "شما اجازه انجام این عملیات را ندارید" },
                { status: 403 }
            );
        }
        const { id } = await params;

        const category = await prisma.category.findUnique({
            where: { id },
            include: {
                children: true,
                products: true,
            },
        });

        if (!category) {
            return NextResponse.json(
                { error: "دسته بندی پیدا نشد" },
                { status: 404 }
            );
        }

        if (category.children.length || category.products.length) {
            return NextResponse.json(
                { error: "ابتدا محصولات و زیرمجموعه های این دسته بندی را تعیین تکلیف کنید" },
                { status: 409 }
            );
        }

        await prisma.category.delete({ where: { id } });

        return NextResponse.json({ success: true });
    } catch {
        return NextResponse.json(
            { error: "حذف دسته بندی ناموفق بود" },
            { status: 500 }
        );
    }
}
