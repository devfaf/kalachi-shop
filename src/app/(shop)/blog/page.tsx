import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, CalendarDays } from "lucide-react";
import { blogArticles } from "@/data/blog";

export default function BlogPage() {
  return (
    <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:py-12">
      <section className="space-y-3 text-center">
        <h1 className="text-2xl font-bold text-[var(--foreground)] sm:text-3xl">
          وبلاگ کالاچی
        </h1>

        <p className="mx-auto max-w-2xl text-sm leading-8 text-[var(--muted-foreground)] sm:text-base">
          جدیدترین مطالب، راهنمای خرید و نکات کاربردی درباره دنیای
          تکنولوژی و لوازم خانگی را در وبلاگ کالاچی دنبال کنید.
        </p>
      </section>

      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {blogArticles.map((article) => (
          <article
            key={article.id}
            className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] transition-shadow hover:shadow-md"
          >
            <div className="relative aspect-[16/9] bg-muted">
              <Image
                src={article.image}
                alt={article.title}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover"
              />
            </div>

            <div className="flex flex-col p-5">
              <span className="w-fit rounded-full bg-[var(--accent)] px-3 py-1 text-xs font-medium text-[var(--primary)]">
                {article.category}
              </span>

              <h2 className="mt-4 line-clamp-2 text-base font-bold leading-7 text-[var(--foreground)]">
                {article.title}
              </h2>

              <p className="mt-2 line-clamp-3 text-sm leading-7 text-[var(--muted-foreground)]">
                {article.excerpt}
              </p>

              <div className="mt-5 flex items-center justify-between border-t border-[var(--border)] pt-4">
                <span className="flex items-center gap-2 text-xs text-[var(--muted-foreground)]">
                  <CalendarDays size={15} />
                  {article.date}
                </span>

                <Link
                  href={`/blog/${article.slug}`}
                  className="flex items-center gap-1 text-sm font-medium text-[var(--primary)] transition-opacity hover:opacity-75"
                >
                  مطالعه مطلب
                  <ArrowLeft size={16} />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
