import React from "react";
import { notFound } from "next/navigation";
import {
  getArticleBySlug,
  getRecentArticles,
  getMostReadArticles,
} from "../queries/articleQueries";
import { CategoryBadge } from "../components/CategoryBadge";
import { ArticleMeta } from "../components/ArticleMeta";
import { ArticleBody } from "../components/ArticleBody";
import { TopicTags } from "../components/TopicTags";
import { RelatedArticles } from "../components/RelatedArticles";
import { MostReadSidebar } from "../components/MostReadSidebar";
import { LikeButton } from "../../engagement/components/LikeButton";
import { SocialShareBar } from "../../engagement/components/SocialShareBar";
import { CommentForm } from "../../engagement/components/CommentForm";
import { CommentList } from "../../engagement/components/CommentList";
import { EditorialLayoutGrid } from "@/design-system/primitives/Grid";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";

export interface ArticleViewProps {
  slug: string;
}

export const ArticleView: React.FC<ArticleViewProps> = async ({ slug }) => {
  const article = await getArticleBySlug(slug);

  if (!article) {
    notFound();
  }

  const [recentArticles, mostRead] = await Promise.all([
    getRecentArticles(4),
    getMostReadArticles(5),
  ]);

  const related = recentArticles.filter((a) => a.id !== article.id);

  const mainArticleContent = (
    <article className="space-y-6">
      <Breadcrumbs
        items={[
          { label: "මුල් පිටුව", href: "/" },
          {
            label: article.category.nameSinhala,
            href: `/category/${article.category.slug}`,
          },
          { label: article.title, active: true },
        ]}
      />
      <div>
        <CategoryBadge
          slug={article.category.slug}
          name={article.category.name}
          nameSinhala={article.category.nameSinhala}
          className="mb-3"
        />
        <h1 className="text-2xl sm:text-4xl font-extrabold text-foreground leading-tight">
          {article.title}
        </h1>
        <ArticleMeta
          author={article.author}
          publishedAt={article.publishedAt}
          photographerCredit={article.photographerCredit}
          className="mt-4 pb-4 border-b border-border"
        />
      </div>

      {/* Featured Media Container with Watermark Indicator */}
      <div className="w-full h-72 sm:h-96 rounded-xl bg-neutral-900 border border-border flex items-center justify-center relative overflow-hidden text-neutral-400 font-semibold">
        <div className="absolute inset-0 flex items-center justify-center">
          {article.title} — සන්දේශය Watermarked Media
        </div>
        <div className="absolute bottom-3 right-3 text-xs bg-black/70 text-white px-2 py-1 rounded-sm">
          © Sandeshaya · Verified
        </div>
      </div>

      {/* Article lead summary */}
      <p className="text-lg sm:text-xl font-semibold text-foreground/90 leading-relaxed italic border-l-4 border-primary pl-4 py-1">
        {article.summary}
      </p>

      {/* Article rich body */}
      <ArticleBody content={article.content} />

      {/* Topic tags */}
      <TopicTags tags={article.topicTags} />

      {/* Social Engagement Island */}
      <div className="flex flex-wrap items-center justify-between gap-4 py-4 my-6 border-y border-border">
        <LikeButton articleSlug={article.slug} initialLikeCount={article.likeCount} />
        <SocialShareBar title={article.title} />
      </div>

      {/* Comments Section */}
      <div className="space-y-6 pt-4">
        <CommentForm articleSlug={article.slug} />
        <CommentList comments={[]} />
      </div>

      {/* Related articles */}
      <RelatedArticles articles={related} />
    </article>
  );

  return (
    <EditorialLayoutGrid
      main={mainArticleContent}
      rail={<MostReadSidebar articles={mostRead} />}
    />
  );
};
