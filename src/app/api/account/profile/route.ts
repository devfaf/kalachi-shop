import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase-server";
import { prisma } from "@/lib/prisma";

const updateProfileSchema = z.object({
    name: z.string().trim().min(2, "نام باید حداقل ۲ کاراکتر باشد.").max(100),
});

export async function PATCH(request: Request) {
    try {
        const supabase = await createClient();

        const {
            data: { user },
        } = await supabase.auth.getUser();

        if (!user || !user.email) {
            return NextResponse.json(
                { error: "برای ویرایش اطلاعات ابتدا وارد حساب خود شوید." },
                { status: 401 }
            );
        }

        const body = await request.json().catch(() => null);
        const validation = updateProfileSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                { error: validation.error.issues[0].message },
                { status: 400 }
            );
        }

        const { name } = validation.data;

        const { error: authError } = await supabase.auth.updateUser({
            data: { name },
        });

        if (authError) {
            return NextResponse.json(
                { error: "به‌روزرسانی اطلاعات حساب ناموفق بود." },
                { status: 500 }
            );
        }

        await prisma.user.upsert({
            where: { id: user.id },
            update: { name },
            create: {
                id: user.id,
                email: user.email,
                name,
            },
        });

        return NextResponse.json({ name });
    } catch (error) {
        console.error("Update profile error:", error);

        return NextResponse.json(
            { error: "به‌روزرسانی اطلاعات حساب ناموفق بود." },
            { status: 500 }
        );
    }
}
