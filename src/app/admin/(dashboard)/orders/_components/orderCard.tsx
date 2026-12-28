"use client";

import Link from "next/link";
import {
  ChevronDown,
  Image as ImageIcon,
  Loader2,
  Package,
} from "lucide-react";

import {
  ORDER_STATUS_ACTION_LABELS,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_TRANSITIONS,
  type OrderStatusValue,
} from "@/lib/orderStatus";

import type { AdminOrder } from "./orderTypes";

const STATUS_BADGE_STYLES: Record<OrderStatusValue, string> = {
  PENDING: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  PROCESSING: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  SHIPPED: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
  DELIVERED: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  CANCELLED: "bg-red-500/10 text-red-600 dark:text-red-400",
};

function formatOrderDate(value: string) {
  return new Date(value).toLocaleString("fa-IR", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

type OrderCardProps = {
  order: AdminOrder;
  expanded: boolean;
  canEdit: boolean;
  updating: boolean;
  onToggle: () => void;
  onStatusChange: (status: OrderStatusValue) => void;
};

export default function OrderCard({
  order,
  expanded,
  canEdit,
  updating,
  onToggle,
  onStatusChange,
}: OrderCardProps) {
  const nextStatuses = ORDER_STATUS_TRANSITIONS[order.status];
  const totalQuantity = order.items.reduce(
    (sum, item) => sum + item.quantity,
    0
  );
  const shortId = order.id.slice(-8);

  return (
    <article className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]">
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="font-semibold text-[var(--foreground)]"
              title={order.id}
            >
              سفارش #{shortId}
            </span>

            <span
              className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${STATUS_BADGE_STYLES[order.status]}`}
            >
              {ORDER_STATUS_LABELS[order.status]}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--muted-foreground)]">
            <span>{formatOrderDate(order.createdAt)}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[var(--foreground)]">
              {order.user.name}
            </span>
          </div>

          <p
            dir="ltr"
            className="w-fit max-w-full truncate rounded-md bg-[var(--accent)] px-2 py-0.5 text-[11px] text-[var(--muted-foreground)]"
          >
            {order.user.email}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="text-left">
            <p className="text-sm font-bold text-[var(--foreground)]">
              {order.total.toLocaleString("fa-IR")} تومان
            </p>
            <p className="mt-0.5 text-[11px] text-[var(--muted-foreground)]">
              {totalQuantity.toLocaleString("fa-IR")} قلم کالا
            </p>
          </div>

          <button
            type="button"
            onClick={onToggle}
            aria-expanded={expanded}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] px-3 py-2 text-xs font-medium text-[var(--foreground)] transition-colors hover:bg-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
          >
            {expanded ? "بستن جزئیات" : "مشاهده جزئیات"}
            <ChevronDown
              size={15}
              className={`transition-transform duration-200 ${
                expanded ? "rotate-180" : ""
              }`}
            />
          </button>
        </div>
      </div>

      {expanded && (
        <div className="grid gap-6 border-t border-[var(--border)] p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div>
            <h3 className="mb-3 text-sm font-semibold text-[var(--foreground)]">
              اقلام سفارش
            </h3>

            <ul className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)]">
              {order.items.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center gap-3 p-3"
                >
                  <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--background)]">
                    {item.product.images[0]?.url ? (
                      <img
                        src={item.product.images[0].url}
                        alt={item.product.persianName}
                        className="size-full object-contain"
                      />
                    ) : (
                      <ImageIcon
                        size={18}
                        className="text-[var(--muted-foreground)]"
                      />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/products/${item.product.slug}`}
                      className="line-clamp-1 text-sm font-medium text-[var(--foreground)] transition-colors hover:text-[var(--primary)]"
                    >
                      {item.product.persianName}
                    </Link>
                    <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                      {item.quantity.toLocaleString("fa-IR")} عدد ×{" "}
                      {item.price.toLocaleString("fa-IR")} تومان
                    </p>
                  </div>

                  <span className="shrink-0 text-sm font-medium text-[var(--foreground)]">
                    {(item.price * item.quantity).toLocaleString("fa-IR")}{" "}
                    تومان
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4">
            <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 text-xs">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[var(--muted-foreground)]">
                  شماره سفارش
                </span>
                <span
                  dir="ltr"
                  className="break-all font-mono text-[11px] text-[var(--foreground)]"
                >
                  {order.id}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-[var(--muted-foreground)]">مشتری</span>
                <span className="text-[var(--foreground)]">
                  {order.user.name}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-[var(--muted-foreground)]">
                  تاریخ ثبت
                </span>
                <span className="text-[var(--foreground)]">
                  {formatOrderDate(order.createdAt)}
                </span>
              </div>

              {order.paymentRefId && (
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[var(--muted-foreground)]">
                    کد پیگیری پرداخت
                  </span>
                  <span
                    dir="ltr"
                    className="font-mono text-[var(--foreground)]"
                  >
                    {order.paymentRefId}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between gap-3 border-t border-[var(--border)] pt-3">
                <span className="font-medium text-[var(--foreground)]">
                  مبلغ کل
                </span>
                <span className="text-sm font-bold text-[var(--foreground)]">
                  {order.total.toLocaleString("fa-IR")} تومان
                </span>
              </div>
            </div>

            {nextStatuses.length > 0 && canEdit && (
              <div>
                <p className="mb-2 text-xs font-medium text-[var(--muted-foreground)]">
                  تغییر وضعیت سفارش
                </p>

                <div className="flex flex-wrap gap-2">
                  {nextStatuses.map((nextStatus) => {
                    const isCancel = nextStatus === "CANCELLED";

                    return (
                      <button
                        key={nextStatus}
                        type="button"
                        disabled={updating}
                        onClick={() => onStatusChange(nextStatus)}
                        className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] disabled:cursor-not-allowed disabled:opacity-50 ${
                          isCancel
                            ? "border border-red-500/30 bg-red-500/10 text-red-600 hover:bg-red-500/15 dark:text-red-400"
                            : "bg-[var(--primary)] text-white hover:opacity-90"
                        }`}
                      >
                        {updating && <Loader2 size={14} className="animate-spin" />}
                        {ORDER_STATUS_ACTION_LABELS[nextStatus]}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {nextStatuses.length > 0 && !canEdit && (
              <p className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-[11px] leading-5 text-[var(--muted-foreground)]">
                با دسترسی نمایشی امکان تغییر وضعیت سفارش وجود ندارد.
              </p>
            )}

            {nextStatuses.length === 0 && (
              <p className="flex items-center gap-2 text-xs text-[var(--muted-foreground)]">
                <Package size={15} />
                این سفارش در وضعیت نهایی است.
              </p>
            )}
          </div>
        </div>
      )}
    </article>
  );
}
