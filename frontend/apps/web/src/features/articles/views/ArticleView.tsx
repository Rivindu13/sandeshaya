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
import { CommentForm } from "../../engagement/components/CommentForm";
import { CommentList } from "../../engagement/components/CommentList";
import { getApprovedComments, getLikeState } from "../../engagement/queries/engagementQueries";
import { ViewCounter } from "../../engagement/components/ViewCounter";
import { SocialShareBar } from "../../engagement/components/SocialShareBar";
import { EditorialLayoutGrid } from "@/design-system/primitives/Grid";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { ArticleImageGraphic } from "../components/ArticleImageGraphic";
import { ResponsiveImage } from "@/features/media/components/ResponsiveImage";
import { AdBanner } from "@/features/ads/components/AdBanner";
import { getAdForPlacement } from "@/features/ads/queries/adQueries";

export interface ArticleViewProps {
  slug: string;
}

export const ArticleView: React.FC<ArticleViewProps> = async ({ slug }) => {
  const article = await getArticleBySlug(slug);

  if (!article) {
    notFound();
  }

  const [recentArticles, mostRead, likeState, comments, inFeedAd] = await Promise.all([
    getRecentArticles(4),
    getMostReadArticles(5),
    getLikeState(article.slug, article.likeCount),
    getApprovedComments(article.slug),
    getAdForPlacement("in-feed"),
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
      <div className="w-full h-72 sm:h-96 rounded-xl overflow-hidden relative border border-border shadow-md">
        <ArticleImageGraphic
          categorySlug={article.category.slug}
          title={article.coverImageAlt || article.title}
          imageUrl={article.coverImageUrl}
          isHero={true}
          priority
        />
      </div>

      {/* Article lead summary */}
      <p className="text-lg sm:text-xl font-semibold text-foreground/90 leading-relaxed italic border-l-4 border-primary pl-4 py-1">
        {article.summary}
      </p>

      {/* Article rich body */}
      <ArticleBody
        content={article.content}
        inFeed={<AdBanner ad={inFeedAd} slot="in-feed" />}
      />

      {/* Photo after the body, with caption, credit and a watermarked download */}
      {article.bodyPhoto && (
        <figure className="space-y-2" data-testid="article-body-photo">
          <div className="overflow-hidden rounded-xl border border-border">
            <ResponsiveImage
              src={article.bodyPhoto.url}
              alt={article.bodyPhoto.altText}
              width={1600}
              height={1000}
              className="w-full h-auto rounded-none"
            />
          </div>
          <figcaption className="flex flex-wrap items-baseline justify-between gap-2 text-sm text-muted-foreground">
            <span>
              {article.bodyPhoto.caption}
              {article.photographerCredit && (
                <span className="italic">
                  {article.bodyPhoto.caption ? " · " : ""}📸 {article.photographerCredit}
                </span>
              )}
            </span>
            <a
              href={article.bodyPhoto.downloadUrl}
              className="text-xs font-semibold text-primary hover:underline"
              download
            >
              ඡායාරූපය බාගන්න (Download photo)
            </a>
          </figcaption>
        </figure>
      )}

      {/* Topic tags */}
      <TopicTags tags={article.topicTags} />

      {/* Social Engagement Island */}
      <div className="flex flex-wrap items-center justify-between gap-4 py-4 my-6 border-y border-border">
        <div className="flex flex-wrap items-center gap-3">
          <LikeButton
            articleSlug={article.slug}
            initialLikeCount={likeState.likeCount}
            initialLiked={likeState.liked}
          />
          <ViewCounter articleSlug={article.slug} initialViewCount={article.viewCount} />
        </div>
        <SocialShareBar title={article.title} />
      </div>

      {/* Reader comments (approved only) and the form to add one */}
      <section aria-labelledby="comments-heading" className="space-y-6" id="comments">
        <h2 id="comments-heading" className="sr-only">Comments</h2>
        <CommentList comments={comments} />
        <CommentForm articleSlug={article.slug} />
      </section>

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
