"use client";

import { useEffect, useState } from "react";
import { Flame } from "lucide-react";
import ProductCard, {
  type ProductCardData,
} from "@/components/product/ProductCard";

type Campaign = {
  id: string;
  name: string;
  endsAt: string;
};

const persianDigits = (value: string) =>
  value.replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);

const formatTime = (value: number) =>
  persianDigits(String(value).padStart(2, "0"));

const AmazingOffersPage = () => {
  const [products, setProducts] = useState<ProductCardData[]>([]);
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [loading, setLoading] = useState(true);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        const [productsResponse, campaignResponse] = await Promise.all([
          fetch("/api/products/amazing-offers"),
          fetch("/api/products/amazing-offers/campaign"),
        ]);

        if (!productsResponse.ok) {
          throw new Error("دریافت محصولات ناموفق بود");
        }

        const productsData: ProductCardData[] =
          await productsResponse.json();
        const campaignData: Campaign | null = campaignResponse.ok
          ? await campaignResponse.json()
          : null;

        if (cancelled) return;

        setProducts(productsData);
        setCampaign(campaignData);
      } catch (error) {
        console.error(error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadData();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!campaign) return;

    const timer = setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => clearInterval(timer);
  }, [campaign]);

  const timeLeft = campaign
    ? Math.max(
        0,
        Math.floor((new Date(campaign.endsAt).getTime() - now) / 1000)
      )
    : 0;

  const hours = Math.floor(timeLeft / 3600);
  const minutes = Math.floor((timeLeft % 3600) / 60);
  const seconds = timeLeft % 60;

  return (
    <main className="container mx-auto px-4 py-8">
      <div className="mb-8 flex items-center gap-3">
        <div className="flex size-12 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
          <Flame size={26} />
        </div>

        <div>
          <h1 className="text-xl font-bold text-foreground sm:text-2xl">
            فروش ویژه
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            محصولات منتخب با قیمت ویژه
          </p>
        </div>
      </div>

      {campaign && (
        <section
          className="mb-8 overflow-hidden rounded-2xl p-5 text-white shadow-[0_24px_50px_-30px_rgba(59,91,219,0.9)] sm:p-6"
          style={{
            backgroundImage:
              "linear-gradient(135deg, var(--primary), var(--secondary))",
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-5">
            <div className="flex items-center gap-3">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-white/15">
                <Flame size={26} />
              </div>

              <div>
                <h2 className="text-lg font-bold sm:text-xl">
                  {campaign.name}
                </h2>
                <p className="mt-1 text-xs text-white/80 sm:text-sm">
                  پیشنهادهای ویژه با قیمت استثنایی · تا پایان کمپین
                </p>
              </div>
            </div>

            <div
              dir="ltr"
              className="flex items-center gap-1.5 text-base font-bold tabular-nums sm:text-lg"
            >
              <span className="rounded-lg bg-white/15 px-2.5 py-1.5">
                {formatTime(hours)}
              </span>
              :
              <span className="rounded-lg bg-white/15 px-2.5 py-1.5">
                {formatTime(minutes)}
              </span>
              :
              <span className="rounded-lg bg-white/15 px-2.5 py-1.5">
                {formatTime(seconds)}
              </span>
            </div>
          </div>
        </section>
      )}

      {loading ? (
        <p className="py-16 text-center text-muted-foreground">
          در حال دریافت محصولات...
        </p>
      ) : products.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-5">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-card px-4 py-16 text-center">
          <Flame className="mx-auto mb-4 text-muted-foreground" size={36} />
          <h2 className="font-semibold text-foreground">
            {campaign
              ? "هنوز محصولی به این کمپین اضافه نشده است"
              : "در حال حاضر کمپین فعالی وجود ندارد"}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {campaign
              ? "به زودی محصولات جدیدی به این بخش اضافه می‌شوند."
              : "به زودی فروش ویژه جدیدی در کالاچی شروع می‌شود."}
          </p>
        </div>
      )}
    </main>
  );
};

export default AmazingOffersPage;
