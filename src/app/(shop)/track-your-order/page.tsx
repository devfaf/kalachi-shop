"use client";

import { useState } from "react";
import Link from "next/link";
import {
    CalendarDays,
    ExternalLink,
    Package,
    Search,
} from "lucide-react";

type TrackedOrderItem = {
    id: string;
    quantity: number;
    price: number;
    product: {
        persianName: string;
        slug: string;
    };
};

type TrackedOrder = {
    id: string;
    status: "PENDING" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED";
    total: number;
    createdAt: string;
    items: TrackedOrderItem[];
};

const statusLabels: Record<TrackedOrder["status"], string> = {
    PENDING: "در انتظار پرداخت",
    PROCESSING: "پرداخت موفق · در حال پردازش",
    SHIPPED: "ارسال شده",
    DELIVERED: "تحویل شده",
    CANCELLED: "لغو شده",
};

export default function TrackOrderPage() {
    const [orderId, setOrderId] = useState("");
    const [email, setEmail] = useState("");
    const [order, setOrder] = useState<TrackedOrder | null>(null);
    const [errorMessage, setErrorMessage] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setLoading(true);
        setErrorMessage("");
        setOrder(null);

        try {
            const params = new URLSearchParams({
                orderId: orderId.trim(),
                email: email.trim(),
            });

            const response = await fetch(`/api/orders/track?${params.toString()}`);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "بررسی وضعیت سفارش ناموفق بود.");
            }

            setOrder(data.order);
        } catch (error) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "بررسی وضعیت سفارش ناموفق بود."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:py-14">
            <div className="mb-8 space-y-2 text-center">
                <h1 className="text-2xl font-bold text-[var(--foreground)] sm:text-3xl">
                    پیگیری سفارش
                </h1>
                <p className="text-sm leading-7 text-[var(--muted-foreground)]">
                    شماره سفارش و ایمیل ثبت‌شده را وارد کنید تا وضعیت سفارش را ببینید.
                </p>
            </div>

            <form
                onSubmit={handleSubmit}
                className="space-y-5 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6"
            >
                <div>
                    <label
                        htmlFor="orderId"
                        className="mb-2 block text-sm font-medium text-[var(--foreground)]"
                    >
                        شماره سفارش
                    </label>
                    <input
                        id="orderId"
                        type="text"
                        value={orderId}
                        onChange={(event) => setOrderId(event.target.value)}
                        placeholder="مثلاً cm123..."
                        dir="ltr"
                        required
                        className="w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-3 text-sm text-[var(--foreground)] outline-none focus:border-[var(--primary)]"
                    />
                </div>

                <div>
                    <label
                        htmlFor="email"
                        className="mb-2 block text-sm font-medium text-[var(--foreground)]"
                    >
                        ایمیل
                    </label>
                    <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="example@email.com"
                        dir="ltr"
                        required
                        className="w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-3 text-sm text-[var(--foreground)] outline-none focus:border-[var(--primary)]"
                    />
                </div>

                {errorMessage && (
                    <p className="rounded-lg bg-red-500/10 p-3 text-sm text-red-500">
                        {errorMessage}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--primary)] py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <Search size={18} />
                    {loading ? "در حال بررسی..." : "پیگیری سفارش"}
                </button>
            </form>

            {order && (
                <section className="mt-6 space-y-5 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
                        <div>
                            <p className="text-xs text-[var(--muted-foreground)]">
                                شماره سفارش
                            </p>
                            <p className="mt-1 text-sm font-medium text-[var(--foreground)]" dir="ltr">
                                {order.id}
                            </p>
                        </div>

                        <span className="rounded-lg bg-[var(--accent)] px-3 py-2 text-xs font-medium text-[var(--primary)]">
                            {statusLabels[order.status]}
                        </span>
                    </div>

                    <div className="space-y-4">
                        {order.items.map((item) => (
                            <div
                                key={item.id}
                                className="flex flex-wrap items-center justify-between gap-3"
                            >
                                <div className="min-w-0">
                                    <Link
                                        href={`/products/${item.product.slug}`}
                                        className="text-sm font-medium text-[var(--foreground)] transition-colors hover:text-[var(--primary)]"
                                    >
                                        {item.product.persianName}
                                    </Link>
                                    <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                                        تعداد: {item.quantity}
                                    </p>
                                </div>

                                <div className="flex shrink-0 flex-col items-end gap-1">
                                    <span className="text-sm text-[var(--muted-foreground)]">
                                        {(item.price * item.quantity).toLocaleString("fa-IR")} تومان
                                    </span>
                                    <Link
                                        href={`/products/${item.product.slug}`}
                                        className="flex items-center gap-1 text-xs font-medium text-[var(--primary)] hover:opacity-75"
                                    >
                                        <ExternalLink size={13} />
                                        مشاهده محصول
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-4">
                        <span className="flex items-center gap-2 text-xs text-[var(--muted-foreground)]">
                            <CalendarDays size={15} />
                            {new Date(order.createdAt).toLocaleDateString("fa-IR")}
                        </span>
                        <p className="text-sm font-bold text-[var(--foreground)]">
                            مبلغ کل: {order.total.toLocaleString("fa-IR")} تومان
                        </p>
                    </div>
                </section>
            )}

            {!order && !loading && (
                <div className="mt-6 flex items-center justify-center gap-2 text-xs text-[var(--muted-foreground)]">
                    <Package size={15} />
                    وضعیت سفارش‌های حساب خود را از بخش سفارش‌های من هم می‌توانید ببینید.
                </div>
            )}
        </main>
    );
}
