"use client";

import { useEffect, useState } from "react";
import {
  ClipboardList,
  Loader2,
  Package,
  RefreshCw,
  Search,
  X,
} from "lucide-react";

import {
  ORDER_STATUSES,
  ORDER_STATUS_LABELS,
  type OrderStatusValue,
} from "@/lib/orderStatus";

import OrderCard from "./_components/orderCard";
import type {
  AdminOrder,
  OrderCounts,
  OrderStatusFilter,
} from "./_components/orderTypes";

const EMPTY_COUNTS: OrderCounts = {
  PENDING: 0,
  PROCESSING: 0,
  SHIPPED: 0,
  DELIVERED: 0,
  CANCELLED: 0,
};

const FILTER_OPTIONS: { value: OrderStatusFilter; label: string }[] = [
  { value: "all", label: "همه سفارش‌ها" },
  ...ORDER_STATUSES.map((status) => ({
    value: status,
    label: ORDER_STATUS_LABELS[status],
  })),
];

export default function AdminOrdersPage() {
  const [role, setRole] = useState<"" | "ADMIN" | "DEMO" | "USER">("");
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [counts, setCounts] = useState<OrderCounts>(EMPTY_COUNTS);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);

  const [statusFilter, setStatusFilter] =
    useState<OrderStatusFilter>("all");
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [pendingCancel, setPendingCancel] = useState<AdminOrder | null>(
    null
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const canEdit = role === "ADMIN";

  useEffect(() => {
    let cancelled = false;

    async function loadRole() {
      try {
        const response = await fetch("/api/auth/role");
        if (!response.ok) return;

        const data = await response.json();

        if (!cancelled) {
          setRole(
            data.role === "ADMIN" || data.role === "DEMO"
              ? data.role
              : "USER"
          );
        }
      } catch (error) {
        console.error("Failed to fetch role:", error);
      }
    }

    void loadRole();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadOrders() {
      try {
        const params = new URLSearchParams();

        if (statusFilter !== "all") params.set("status", statusFilter);
        if (appliedSearch) params.set("q", appliedSearch);
        if (page > 1) params.set("page", String(page));

        const query = params.toString();
        const response = await fetch(
          `/api/admin/orders${query ? `?${query}` : ""}`
        );
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "دریافت سفارش‌ها ناموفق بود.");
        }

        if (cancelled) return;

        setOrders(data.orders);
        setCounts({ ...EMPTY_COUNTS, ...data.counts });
        setTotal(data.total);
        setTotalPages(data.totalPages);
        setError("");
      } catch (error) {
        if (cancelled) return;

        setError(
          error instanceof Error
            ? error.message
            : "دریافت سفارش‌ها ناموفق بود."
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadOrders();

    return () => {
      cancelled = true;
    };
  }, [statusFilter, appliedSearch, page, reloadKey]);

  function handleFilterChange(nextFilter: OrderStatusFilter) {
    if (nextFilter === statusFilter) return;

    setLoading(true);
    setStatusFilter(nextFilter);
    setPage(1);
    setExpandedId(null);
    setActionMessage("");
  }

  function handleSearchSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextQuery = searchInput.trim();

    if (nextQuery === appliedSearch && page === 1) return;

    setLoading(true);
    setAppliedSearch(nextQuery);
    setPage(1);
    setExpandedId(null);
    setActionMessage("");
  }

  function handleClearSearch() {
    if (!searchInput && !appliedSearch) return;

    setLoading(true);
    setSearchInput("");
    setAppliedSearch("");
    setPage(1);
    setExpandedId(null);
    setActionMessage("");
  }

  function handleResetFilters() {
    setLoading(true);
    setStatusFilter("all");
    setSearchInput("");
    setAppliedSearch("");
    setPage(1);
    setExpandedId(null);
    setActionMessage("");
  }

  function handleRefresh() {
    setLoading(true);
    setActionMessage("");
    setReloadKey((value) => value + 1);
  }

  function handlePageChange(nextPage: number) {
    if (nextPage < 1 || nextPage > totalPages || nextPage === page) return;

    setLoading(true);
    setPage(nextPage);
    setExpandedId(null);
  }

  async function updateOrderStatus(
    order: AdminOrder,
    nextStatus: OrderStatusValue
  ) {
    setUpdatingId(order.id);
    setError("");
    setActionMessage("");

    try {
      const response = await fetch(`/api/admin/orders/${order.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "تغییر وضعیت سفارش ناموفق بود.");
      }

      setOrders((prev) =>
        prev.map((item) =>
          item.id === order.id ? { ...item, status: nextStatus } : item
        )
      );
      setActionMessage(
        `وضعیت سفارش #${order.id.slice(-8)} به «${ORDER_STATUS_LABELS[nextStatus]}» تغییر کرد.`
      );
      setPendingCancel(null);
      setReloadKey((value) => value + 1);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "تغییر وضعیت سفارش ناموفق بود."
      );
      setPendingCancel(null);
    } finally {
      setUpdatingId(null);
    }
  }

  function handleStatusRequest(
    order: AdminOrder,
    nextStatus: OrderStatusValue
  ) {
    if (role !== "ADMIN" || updatingId) return;

    if (nextStatus === "CANCELLED") {
      setPendingCancel(order);
      return;
    }

    void updateOrderStatus(order, nextStatus);
  }

  const allOrdersCount = ORDER_STATUSES.reduce(
    (sum, status) => sum + counts[status],
    0
  );

  const hasActiveFilters =
    statusFilter !== "all" || Boolean(appliedSearch);

  return (
    <main className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[var(--primary)]">
            <ClipboardList size={20} />
            <span className="text-sm font-medium">مدیریت فروشگاه</span>
          </div>

          <h1 className="text-2xl font-bold text-[var(--foreground)]">
            مدیریت سفارش‌ها
          </h1>

          <p className="mt-2 text-sm text-[var(--muted-foreground)]">
            سفارش‌های مشتریان را بررسی کن و وضعیت آن‌ها را به‌روزرسانی کن.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm text-[var(--foreground)] transition-colors hover:bg-[var(--accent)] disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          بروزرسانی
        </button>
      </div>

      {role === "DEMO" && (
        <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs leading-6 text-amber-700 dark:text-amber-400">
          شما با دسترسی نمایشی (DEMO) وارد شده‌اید؛ امکان تغییر وضعیت
          سفارش‌ها وجود ندارد.
        </p>
      )}

      <section
        aria-label="فیلتر وضعیت سفارش‌ها"
        className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6"
      >
        {FILTER_OPTIONS.map((option) => {
          const isActive = statusFilter === option.value;
          const count =
            option.value === "all"
              ? allOrdersCount
              : counts[option.value];

          return (
            <button
              key={option.value}
              type="button"
              onClick={() => handleFilterChange(option.value)}
              aria-pressed={isActive}
              className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-3 text-right transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] ${
                isActive
                  ? "border-[var(--primary)] bg-[var(--accent)] text-[var(--foreground)] shadow-[0_10px_24px_-18px_rgba(59,91,219,0.9)]"
                  : "border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:border-[var(--primary)]/40 hover:text-[var(--foreground)]"
              }`}
            >
              <span className="text-xs font-medium">{option.label}</span>
              <span
                className={`text-base font-bold tabular-nums ${
                  isActive
                    ? "text-[var(--primary)]"
                    : "text-[var(--foreground)]"
                }`}
              >
                {count.toLocaleString("fa-IR")}
              </span>
            </button>
          );
        })}
      </section>

      <form
        onSubmit={handleSearchSubmit}
        className="flex flex-wrap items-center gap-2"
      >
        <div className="relative min-w-0 flex-1 basis-64">
          <Search
            size={17}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]"
          />
          <input
            type="text"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="جست‌وجو با شماره سفارش، نام یا ایمیل مشتری..."
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--card)] py-2.5 pr-10 pl-3 text-sm text-[var(--foreground)] outline-none placeholder:text-[var(--muted-foreground)] focus:border-[var(--primary)]"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-[var(--primary)] px-4 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          جست‌وجو
        </button>

        {(searchInput || appliedSearch) && (
          <button
            type="button"
            onClick={handleClearSearch}
            aria-label="پاک کردن جست‌وجو"
            className="inline-flex size-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--foreground)]"
          >
            <X size={16} />
          </button>
        )}
      </form>

      {actionMessage && (
        <p
          role="status"
          className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs leading-6 text-emerald-700 dark:text-emerald-400"
        >
          {actionMessage}
        </p>
      )}

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-600 dark:text-red-400"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={handleRefresh}
            className="rounded-lg border border-red-500/30 px-3 py-1.5 font-medium transition-colors hover:bg-red-500/10"
          >
            تلاش مجدد
          </button>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-28 animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--card)]"
            />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--card)] px-6 py-16 text-center">
          <Package
            size={40}
            className="mb-4 text-[var(--muted-foreground)]"
          />
          <h2 className="font-semibold text-[var(--foreground)]">
            {hasActiveFilters
              ? "سفارشی با این مشخصات پیدا نشد"
              : "هنوز سفارشی ثبت نشده است"}
          </h2>
          <p className="mt-2 text-sm text-[var(--muted-foreground)]">
            {hasActiveFilters
              ? "فیلترها یا عبارت جست‌وجو را تغییر بده."
              : "سفارش‌های جدید مشتریان در این بخش نمایش داده می‌شوند."}
          </p>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-5 rounded-xl border border-[var(--border)] px-4 py-2 text-sm text-[var(--foreground)] transition-colors hover:bg-[var(--accent)]"
            >
              حذف فیلترها
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              expanded={expandedId === order.id}
              canEdit={canEdit}
              updating={updatingId === order.id}
              onToggle={() =>
                setExpandedId((current) =>
                  current === order.id ? null : order.id
                )
              }
              onStatusChange={(nextStatus) =>
                handleStatusRequest(order, nextStatus)
              }
            />
          ))}
        </div>
      )}

      {!loading && orders.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[var(--muted-foreground)]">
            نمایش {orders.length.toLocaleString("fa-IR")} از{" "}
            {total.toLocaleString("fa-IR")} سفارش
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handlePageChange(page - 1)}
              disabled={page <= 1}
              className="rounded-xl border border-[var(--border)] px-3 py-1.5 text-xs text-[var(--foreground)] transition-colors hover:bg-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              قبلی
            </button>

            <span className="text-xs tabular-nums text-[var(--muted-foreground)]">
              صفحه {page.toLocaleString("fa-IR")} از{" "}
              {totalPages.toLocaleString("fa-IR")}
            </span>

            <button
              type="button"
              onClick={() => handlePageChange(page + 1)}
              disabled={page >= totalPages}
              className="rounded-xl border border-[var(--border)] px-3 py-1.5 text-xs text-[var(--foreground)] transition-colors hover:bg-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              بعدی
            </button>
          </div>
        </div>
      )}

      {pendingCancel && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-order-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-sm rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-xl">
            <h2
              id="cancel-order-title"
              className="text-lg font-bold text-[var(--foreground)]"
            >
              لغو سفارش
            </h2>

            <p className="mt-3 text-sm leading-7 text-[var(--muted-foreground)]">
              آیا از لغو سفارش #{pendingCancel.id.slice(-8)} مطمئن
              هستید؟ با لغو سفارش، موجودی محصولات آن به انبار برگردانده
              می‌شود.
            </p>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setPendingCancel(null)}
                disabled={updatingId === pendingCancel.id}
                className="flex-1 rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm text-[var(--foreground)] transition hover:bg-[var(--muted)] disabled:opacity-50"
              >
                انصراف
              </button>

              <button
                type="button"
                onClick={() =>
                  void updateOrderStatus(pendingCancel, "CANCELLED")
                }
                disabled={updatingId === pendingCancel.id}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {updatingId === pendingCancel.id && (
                  <Loader2 size={15} className="animate-spin" />
                )}
                تایید لغو
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
