"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Clock,
  Link2,
  MessageCircle,
  Send,
  ShoppingBag,
} from "lucide-react";

import type { BlogArticle } from "@/data/blog";

type ArticleDetailProps = {
  article: BlogArticle;
  prev: BlogArticle | null;
  next: BlogArticle | null;
};

const sectionId = (index: number) => `article-section-${index}`;
const SCROLL_ANCHOR_RATIO = 0.42;

type ArticleNavCardProps = {
  article: BlogArticle;
  label: string;
  direction: "prev" | "next";
};

type ShareButtonsProps = {
  copied: boolean;
  onCopy: () => void;
  onTelegram: () => void;
  onWhatsapp: () => void;
  onX: () => void;
};

function ShareButtons({
  copied,
  onCopy,
  onTelegram,
  onWhatsapp,
  onX,
}: ShareButtonsProps) {
  const buttonClass =
    "flex size-11 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--primary)]/40 hover:text-[var(--primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)] motion-reduce:transition-none lg:size-9";

  return (
    <div>
      <div className="flex items-center gap-2.5 lg:gap-2">
        <button
          type="button"
          onClick={onCopy}
          aria-label="کپی لینک مقاله"
          title="کپی لینک مقاله"
          className={buttonClass}
        >
          {copied ? <Check size={16} /> : <Link2 size={16} />}
        </button>

        <button
          type="button"
          onClick={onTelegram}
          aria-label="اشتراک‌گذاری در تلگرام"
          title="تلگرام"
          className={buttonClass}
        >
          <Send size={16} />
        </button>

        <button
          type="button"
          onClick={onWhatsapp}
          aria-label="اشتراک‌گذاری در واتس‌اپ"
          title="واتس‌اپ"
          className={buttonClass}
        >
          <MessageCircle size={16} />
        </button>

        <button
          type="button"
          onClick={onX}
          aria-label="اشتراک‌گذاری در X"
          title="X"
          className={buttonClass}
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="size-3.5 fill-current"
          >
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231L18.244 2.25Zm-1.161 17.52h1.833L7.084 4.126H5.117l11.966 15.644Z" />
          </svg>
        </button>
      </div>

      <p
        aria-live="polite"
        className={`mt-2 text-[11px] text-[var(--primary)] transition-opacity duration-300 ${
          copied ? "opacity-100" : "opacity-0"
        }`}
      >
        لینک مقاله کپی شد.
      </p>
    </div>
  );
}

function ProductsCta() {
  return (
    <Link
      href="/products"
      className="group flex min-h-12 w-full items-center justify-between gap-3 rounded-xl bg-[var(--primary)] px-4 py-3 text-sm font-semibold text-[var(--primary-foreground)] shadow-[0_12px_28px_-14px_rgba(59,91,219,0.85)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_34px_-14px_rgba(107,79,216,0.75)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)] motion-reduce:transition-none"
      style={{
        backgroundImage:
          "linear-gradient(135deg, var(--primary), var(--secondary))",
      }}
    >
      <span className="flex items-center gap-2">
        <ShoppingBag
          size={17}
          className="transition-transform duration-300 group-hover:-rotate-6 motion-reduce:transition-none"
        />
        مشاهده محصولات
      </span>
      <ArrowLeft
        size={16}
        className="opacity-85 transition-transform duration-300 group-hover:-translate-x-1 motion-reduce:transition-none"
      />
    </Link>
  );
}

function ArticleNavCard({ article, label, direction }: ArticleNavCardProps) {
  return (
    <Link
      href={`/blog/${article.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] transition-all duration-300 hover:-translate-y-1 hover:border-[var(--primary)]/40 hover:shadow-[0_18px_40px_-24px_rgba(59,91,219,0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)] motion-reduce:transition-none"
    >
      <div className="relative h-40 w-full overflow-hidden bg-[var(--muted)] sm:h-44">
        <Image
          src={article.image}
          alt={article.title}
          fill
          sizes="(max-width: 640px) 100vw, 380px"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transition-none"
        />

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-black/0 to-black/0" />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <span className="flex items-center gap-2 text-xs font-medium text-[var(--muted-foreground)]">
          {direction === "prev" ? (
            <ArrowRight
              size={15}
              className="transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none"
            />
          ) : null}
          {label}
          {direction === "next" ? (
            <ArrowLeft
              size={15}
              className="transition-transform duration-300 group-hover:-translate-x-1 motion-reduce:transition-none"
            />
          ) : null}
        </span>

        <h3 className="mt-2 line-clamp-2 text-base font-bold leading-8 text-[var(--foreground)] transition-colors duration-300 group-hover:text-[var(--primary)] motion-reduce:transition-none">
          {article.title}
        </h3>

        <p className="mt-2 line-clamp-2 text-sm leading-7 text-[var(--muted-foreground)]">
          {article.excerpt}
        </p>
      </div>
    </Link>
  );
}

export default function ArticleDetail({
  article,
  prev,
  next,
}: ArticleDetailProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  const activeIndexRef = useRef(0);
  const topProgressRef = useRef<HTMLDivElement>(null);
  const tocListRef = useRef<HTMLDivElement>(null);
  const tocFillRef = useRef<HTMLSpanElement>(null);
  const tocItemRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const mobileTocRef = useRef<HTMLDivElement>(null);
  const mobileProgressRef = useRef<HTMLDivElement>(null);
  const mobileChipRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const copiedTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const sectionCount = article.sections.length;

  function centerMobileChip(index: number) {
    const container = mobileTocRef.current;
    const chip = mobileChipRefs.current[index];

    if (!container || !chip || container.clientWidth === 0) return;

    const chipRect = chip.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();
    const delta =
      chipRect.left +
      chipRect.width / 2 -
      (containerRect.left + containerRect.width / 2);

    if (Math.abs(delta) < 4) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    container.scrollBy({
      left: delta,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }

  function moveTocProgress(index: number) {
    const item = tocItemRefs.current[index];
    const list = tocListRef.current;
    const fill = tocFillRef.current;

    if (!item || !list || !fill) return;

    const itemRect = item.getBoundingClientRect();
    const listRect = list.getBoundingClientRect();
    const height = itemRect.bottom - listRect.top;

    fill.style.height = `${Math.max(0, height)}px`;
  }

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;

      const scrollY = window.scrollY;
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - window.innerHeight;
      const progress =
        maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;

      if (topProgressRef.current) {
        topProgressRef.current.style.transform = `scaleX(${progress})`;
      }

      if (mobileProgressRef.current) {
        mobileProgressRef.current.style.transform = `scaleX(${progress})`;
      }

      let current = 0;
      const anchorY = window.innerHeight * SCROLL_ANCHOR_RATIO;

      for (let index = 0; index < sectionCount; index += 1) {
        const element = document.getElementById(sectionId(index));

        if (element && element.getBoundingClientRect().top <= anchorY) {
          current = index;
        }
      }

      if (maxScroll > 0 && scrollY >= maxScroll - 2) {
        current = Math.max(0, sectionCount - 1);
      }

      if (current !== activeIndexRef.current) {
        activeIndexRef.current = current;
        setActiveIndex(current);
        centerMobileChip(current);
      }

      moveTocProgress(current);
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(update);
      }
    };

    scheduleUpdate();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, [sectionCount]);

  useEffect(() => {
    return () => {
      if (copiedTimeoutRef.current) {
        clearTimeout(copiedTimeoutRef.current);
      }
    };
  }, []);

  function handleTocClick(
    event: React.MouseEvent<HTMLAnchorElement>,
    index: number
  ) {
    event.preventDefault();

    const element = document.getElementById(sectionId(index));
    if (!element) return;

    const anchorOffset = window.innerHeight * SCROLL_ANCHOR_RATIO;
    const top = Math.max(
      0,
      element.getBoundingClientRect().top + window.scrollY - anchorOffset
    );

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    window.scrollTo({
      top,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
    window.history.replaceState(null, "", `#${sectionId(index)}`);
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);

      if (copiedTimeoutRef.current) {
        clearTimeout(copiedTimeoutRef.current);
      }

      copiedTimeoutRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  function openShareWindow(url: string) {
    window.open(url, "_blank", "noopener,noreferrer");
  }

  function handleTelegramShare() {
    const pageUrl = encodeURIComponent(window.location.href);
    const text = encodeURIComponent(article.title);

    openShareWindow(`https://t.me/share/url?url=${pageUrl}&text=${text}`);
  }

  function handleWhatsappShare() {
    const text = encodeURIComponent(`${article.title} ${window.location.href}`);

    openShareWindow(`https://wa.me/?text=${text}`);
  }

  function handleXShare() {
    const pageUrl = encodeURIComponent(window.location.href);
    const text = encodeURIComponent(article.title);

    openShareWindow(
      `https://twitter.com/intent/tweet?url=${pageUrl}&text=${text}`
    );
  }

  return (
    <main className="relative mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:pt-12">
      <div className="fixed inset-x-0 top-0 z-[60] h-[3px]">
        <div
          ref={topProgressRef}
          className="h-full origin-right bg-[linear-gradient(90deg,var(--primary),var(--secondary))] will-change-transform"
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      <header className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="rounded-full bg-[var(--accent)] px-3 py-1.5 font-medium text-[var(--accent-foreground)]">
            {article.category}
          </span>

          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-[var(--muted-foreground)] transition-colors hover:text-[var(--primary)]"
          >
            <span>وبلاگ کالاچی</span>
            <ArrowLeft size={14} />
          </Link>
        </div>

        <h1 className="max-w-4xl text-3xl font-extrabold leading-[1.45] text-[var(--foreground)] sm:text-4xl sm:leading-[1.4] lg:text-[2.65rem] lg:leading-[1.35]">
          {article.title}
        </h1>

        <p className="max-w-3xl text-sm leading-8 text-[var(--muted-foreground)] sm:text-base">
          {article.excerpt}
        </p>
      </header>

      <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-[270px_minmax(0,1fr)] lg:gap-14">
        <aside className="hidden lg:block">
          <div className="space-y-7 lg:sticky lg:top-24">
            <div>
              <p className="mb-2.5 text-[11px] font-medium text-[var(--muted-foreground)]">
                تاریخ انتشار
              </p>

              <p className="flex items-center gap-2 text-sm text-[var(--foreground)]">
                <CalendarDays
                  size={16}
                  className="text-[var(--muted-foreground)]"
                />
                {article.date}
              </p>

              <p className="mt-2 flex items-center gap-2 text-xs text-[var(--muted-foreground)]">
                <Clock size={14} />
                {article.readTime} مطالعه
              </p>
            </div>

            <div>
              <p className="mb-3 text-[11px] font-medium text-[var(--muted-foreground)]">
                فهرست مطالب
              </p>

              <div ref={tocListRef} className="relative flex flex-col">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 right-0 top-0 w-[2px] rounded-full bg-[var(--border)]"
                />

                <span
                  ref={tocFillRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute right-0 top-0 w-[2px] rounded-full bg-[var(--primary)] transition-[height] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                  style={{ height: 0 }}
                />

                {article.sections.map((section, index) => {
                  const isActive = activeIndex === index;
                  const isPassed = index < activeIndex;

                  return (
                    <a
                      key={section.heading}
                      ref={(element) => {
                        tocItemRefs.current[index] = element;
                      }}
                      href={`#${sectionId(index)}`}
                      onClick={(event) => handleTocClick(event, index)}
                      aria-current={isActive ? "location" : undefined}
                      className={`relative flex items-start py-2.5 pl-2 pr-4 text-[13px] leading-6 transition-[color,opacity] duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)] ${
                        isActive
                          ? "font-semibold text-[var(--primary)] opacity-100"
                          : isPassed
                            ? "font-normal text-[var(--primary)] opacity-65"
                            : "font-normal text-[var(--muted-foreground)] opacity-100 hover:text-[var(--foreground)]"
                      }`}
                    >
                      <span>{section.heading}</span>
                    </a>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="mb-3 text-[11px] font-medium text-[var(--muted-foreground)]">
                اشتراک‌گذاری
              </p>

              <ShareButtons
                copied={copied}
                onCopy={handleCopyLink}
                onTelegram={handleTelegramShare}
                onWhatsapp={handleWhatsappShare}
                onX={handleXShare}
              />
            </div>

            <ProductsCta />
          </div>
        </aside>

        <article className="min-w-0">
          <figure className="relative overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--muted)] shadow-[0_28px_70px_-32px_rgba(59,91,219,0.45)]">
            <div className="relative aspect-[16/10]">
              <Image
                src={article.image}
                alt={article.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 820px"
                className="object-cover transition-transform duration-700 ease-out hover:scale-[1.03]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-black/0 to-black/0" />
            </div>

            <figcaption className="absolute bottom-4 right-4 rounded-full bg-black/45 px-3 py-1.5 text-xs text-white backdrop-blur-md">
              {article.category} · {article.readTime} مطالعه
            </figcaption>
          </figure>

          <div className="mt-5 lg:hidden">
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-[0_18px_40px_-30px_rgba(26,29,43,0.35)]">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[var(--muted-foreground)]">
                <span className="flex items-center gap-2">
                  <CalendarDays size={15} className="text-[var(--primary)]" />
                  {article.date}
                </span>

                <span
                  aria-hidden="true"
                  className="h-3.5 w-px bg-[var(--border)]"
                />

                <span className="flex items-center gap-2">
                  <Clock size={15} className="text-[var(--primary)]" />
                  {article.readTime} مطالعه
                </span>
              </div>

              <div className="mt-4 border-t border-[var(--border)] pt-4">
                <div className="mb-2.5 flex items-center justify-between gap-3">
                  <p className="text-[11px] font-medium text-[var(--muted-foreground)]">
                    فهرست مطالب
                  </p>

                  <span className="text-[11px] tabular-nums text-[var(--muted-foreground)]">
                    {(activeIndex + 1).toLocaleString("fa-IR")} از{" "}
                    {sectionCount.toLocaleString("fa-IR")}
                  </span>
                </div>

                <div className="h-1 overflow-hidden rounded-full bg-[var(--muted)]">
                  <div
                    ref={mobileProgressRef}
                    className="h-full origin-right rounded-full bg-[var(--primary)] will-change-transform"
                    style={{ transform: "scaleX(0)" }}
                  />
                </div>

                <div
                  ref={mobileTocRef}
                  className="relative mt-3 flex gap-2 overflow-x-auto pb-0.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                >
                  {article.sections.map((section, index) => {
                    const isActive = activeIndex === index;
                    const isPassed = index < activeIndex;

                    return (
                      <a
                        key={section.heading}
                        ref={(element) => {
                          mobileChipRefs.current[index] = element;
                        }}
                        href={`#${sectionId(index)}`}
                        onClick={(event) => handleTocClick(event, index)}
                        aria-current={isActive ? "location" : undefined}
                        className={`inline-flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-full border px-4 text-[12.5px] leading-5 transition-[color,opacity,background-color,border-color] duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--card)] motion-reduce:transition-none ${
                          isActive
                            ? "border-transparent bg-[var(--primary)] font-semibold text-[var(--primary-foreground)] opacity-100 shadow-[0_8px_18px_-10px_rgba(59,91,219,0.9)]"
                            : isPassed
                              ? "border-[var(--border)] bg-transparent font-normal text-[var(--primary)] opacity-65"
                              : "border-[var(--border)] bg-transparent font-normal text-[var(--muted-foreground)] opacity-100"
                        }`}
                      >
                        {section.heading}
                      </a>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-10 space-y-12">
            {article.sections.map((section, index) => (
              <section
                key={section.heading}
                id={sectionId(index)}
                className="scroll-mt-28 space-y-4"
              >
                <h2 className="flex items-center gap-3 text-xl font-bold leading-9 text-[var(--foreground)] sm:text-2xl sm:leading-10">
                  <span
                    aria-hidden="true"
                    className="h-6 w-1 shrink-0 rounded-full bg-[var(--primary)]"
                  />
                  {section.heading}
                </h2>

                <div className="max-w-[68ch] space-y-4">
                  {section.paragraphs.map((paragraph) => (
                    <p
                      key={paragraph}
                      className="text-[15px] leading-9 text-[var(--muted-foreground)]"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <div className="mt-14 space-y-4 lg:hidden">
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
              <p className="mb-3 text-[11px] font-medium text-[var(--muted-foreground)]">
                اشتراک‌گذاری این مقاله
              </p>

              <ShareButtons
                copied={copied}
                onCopy={handleCopyLink}
                onTelegram={handleTelegramShare}
                onWhatsapp={handleWhatsappShare}
                onX={handleXShare}
              />
            </div>

            <ProductsCta />
          </div>

          {(prev || next) && (
            <nav
              aria-label="ناوبری مقالات"
              className="mt-14 grid gap-5 border-t border-[var(--border)] pt-8 lg:mt-16 sm:grid-cols-2"
            >
              {prev ? (
                <ArticleNavCard article={prev} label="مقاله قبلی" direction="prev" />
              ) : (
                <span className="hidden sm:block" />
              )}

              {next ? (
                <ArticleNavCard article={next} label="مقاله بعدی" direction="next" />
              ) : (
                <span className="hidden sm:block" />
              )}
            </nav>
          )}

          <div className="mt-10 flex justify-center">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 text-sm font-medium text-[var(--primary)] transition-opacity hover:opacity-75"
            >
              <ArrowRight size={16} />
              مشاهده همه مقالات
            </Link>
          </div>
        </article>
      </div>
    </main>
  );
}
