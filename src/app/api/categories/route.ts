
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserRole } from "@/lib/auth";

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: "asc" },
    });

    return NextResponse.json(categories);
  } catch {
    return NextResponse.json(
      { error: "دریافت دسته بندی ها ناموفق بود" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const role = await getCurrentUserRole();

  if (role !== "ADMIN") {
    return NextResponse.json(
      { error: "شما اجازه انجام این عملیات را ندارید" },
      { status: 403 }
    );
  }

  try {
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
    }

    const category = await prisma.category.create({
      data: { name, slug, parentId },
    });

    return NextResponse.json(category, { status: 201 });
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
      { error: "ایجاد دسته بندی ناموفق بود" },
      { status: 500 }
    );
  }
}
