"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Image as ImageIcon,
  Loader2,
  Search,
  Sparkles,
} from "lucide-react";

type OfferProduct = {
  id: string;
  persianName: string;
  englishName: string;
  price: number;
  originalPrice: number;
  stock: number;
  isAmazingOffer: boolean;
  category?: {
    id: string;
    name: string;
  } | null;
  images?: {
    url: string;
    sortOrder: number;
  }[];
};

type OfferProductsPickerProps = {
  role: "" | "ADMIN" | "DEMO" | "USER";
};

export default function OfferProductsPicker({
  role,
}: OfferProductsPickerProps) {
  const [products, setProducts] = useState<OfferProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const canEdit = role === "ADMIN";

  useEffect(() => {
    let cancelled = false;

    async function loadProducts() {
      try {
        const response = await fetch("/api/products");

        if (!response.ok) {
          throw new Error("دریافت محصولات ناموفق بود.");
        }

        const data: OfferProduct[] = await response.json();

        if (cancelled) return;

        setProducts(data);
      } catch (error) {
        if (cancelled) return;

        setLoadError(
          error instanceof Error
            ? error.message
            : "دریافت محصولات ناموفق بود."
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  const selectedCount = useMemo(
    () => products.filter((product) => product.isAmazingOffer).length,
    [products]
  );

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return products;

    return products.filter((product) => {
      return (
        product.persianName.toLowerCase().includes(term) ||
        product.englishName.toLowerCase().includes(term) ||
        (product.category?.name.toLowerCase().includes(term) ?? false)
      );
    });
  }, [products, search]);

  async function toggleProduct(product: OfferProduct) {
    if (!canEdit || togglingId) return;

    const nextValue = !product.isAmazingOffer;

    setTogglingId(product.id);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/admin/amazing-offers/products", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId: product.id,
          isAmazingOffer: nextValue,
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "به‌روزرسانی محصول ناموفق بود.");
      }

      setProducts((prev) =>
        prev.map((item) =>
          item.id === product.id
            ? { ...item, isAmazingOffer: nextValue }
            : item
        )
      );
      setMessage(
        nextValue
          ? `«${product.persianName}» به محصولات شگفت‌انگیز اضافه شد.`
          : `«${product.persianName}» از محصولات شگفت‌انگیز حذف شد.`
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "به‌روزرسانی محصول ناموفق بود."
      );
    } finally {
      setTogglingId(null);
    }
  }

  return (
    <section className="max-w-3xl rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Sparkles size={20} className="text-[var(--primary)]" />
          <h2 className="font-semibold text-[var(--foreground)]">
            محصولات شگفت‌انگیز
          </h2>
        </div>

        <span className="rounded-full bg-[var(--accent)] px-3 py-1 text-xs font-medium text-[var(--accent-foreground)]">
          {selectedCount.toLocaleString("fa-IR")} محصول انتخاب شده
        </span>
      </div>

      <p className="text-xs leading-6 text-[var(--muted-foreground)]">
        محصولاتی که در کمپین شگفت‌انگیز نمایش داده می‌شوند را انتخاب کن.
        این محصولات فقط زمانی در فروشگاه نمایش داده می‌شوند که کمپین فعال
        و در بازه زمانی خودش باشد.
      </p>

      {role === "DEMO" && (
        <p className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs leading-6 text-amber-700 dark:text-amber-400">
          با دسترسی نمایشی امکان تغییر محصولات شگفت‌انگیز وجود ندارد.
        </p>
      )}

      <div className="relative mt-4">
        <Search
          size={17}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]"
        />
        <input
          type="text"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="جست‌وجوی نام محصول یا دسته‌بندی..."
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] py-2.5 pr-10 pl-3 text-sm text-[var(--foreground)] outline-none placeholder:text-[var(--muted-foreground)] focus:border-[var(--primary)]"
        />
      </div>

      {loadError && (
        <p
          role="alert"
          className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-600 dark:text-red-400"
        >
          {loadError}
        </p>
      )}

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-600 dark:text-red-400"
        >
          {error}
        </p>
      )}

      {message && (
        <p
          role="status"
          className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-700 dark:text-emerald-400"
        >
          {message}
        </p>
      )}

      <div className="mt-4 overflow-hidden rounded-xl border border-[var(--border)]">
        {loading ? (
          <div className="space-y-3 p-4">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-12 animate-pulse rounded-lg bg-[var(--muted)]"
              />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <p className="px-4 py-10 text-center text-sm text-[var(--muted-foreground)]">
            {products.length === 0
              ? "هنوز محصولی در فروشگاه ثبت نشده است."
              : "محصولی با این مشخصات پیدا نشد."}
          </p>
        ) : (
          <ul className="max-h-[420px] divide-y divide-[var(--border)] overflow-y-auto">
            {filteredProducts.map((product) => {
              const isToggling = togglingId === product.id;

              return (
                <li
                  key={product.id}
                  className="flex items-center gap-3 px-3 py-3 sm:px-4"
                >
                  <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--background)]">
                    {product.images?.[0]?.url ? (
                      <img
                        src={product.images[0].url}
                        alt={product.persianName}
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
                    <p className="truncate text-sm font-medium text-[var(--foreground)]">
                      {product.persianName}
                    </p>
                    <p className="mt-1 truncate text-[11px] text-[var(--muted-foreground)]">
                      {product.category?.name ?? "بدون دسته‌بندی"} ·{" "}
                      {product.price.toLocaleString("fa-IR")} تومان
                      {product.stock <= 0 && (
                        <span className="text-red-600 dark:text-red-400">
                          {" "}
                          · ناموجود
                        </span>
                      )}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={product.isAmazingOffer}
                    aria-label={
                      product.isAmazingOffer
                        ? `حذف ${product.persianName} از محصولات شگفت‌انگیز`
                        : `افزودن ${product.persianName} به محصولات شگفت‌انگیز`
                    }
                    onClick={() => void toggleProduct(product)}
                    disabled={!canEdit || togglingId !== null}
                    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--card)] disabled:cursor-not-allowed disabled:opacity-50 ${
                      product.isAmazingOffer
                        ? "justify-end bg-[var(--primary)]"
                        : "justify-start bg-[var(--muted)]"
                    }`}
                  >
                    <span className="flex size-5 items-center justify-center rounded-full bg-white shadow-sm">
                      {isToggling && (
                        <Loader2
                          size={12}
                          className="animate-spin text-[var(--primary)]"
                        />
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
