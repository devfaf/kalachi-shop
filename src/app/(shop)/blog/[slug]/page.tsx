import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  blogArticles,
  getAdjacentBlogArticles,
  getBlogArticleBySlug,
} from "@/data/blog";
import ArticleDetail from "./_components/ArticleDetail";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return blogArticles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getBlogArticleBySlug(slug);

  if (!article) {
    return { title: "مقاله پیدا نشد | کالاچی" };
  }

  return {
    title: `${article.title} | وبلاگ کالاچی`,
    description: article.excerpt,
  };
}

export default async function BlogArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const article = getBlogArticleBySlug(slug);

  if (!article) {
    notFound();
  }

  const { prev, next } = getAdjacentBlogArticles(slug);

  return <ArticleDetail article={article} prev={prev} next={next} />;
}
