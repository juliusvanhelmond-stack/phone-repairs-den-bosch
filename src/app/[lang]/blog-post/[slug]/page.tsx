import type { Metadata } from "next";
import { Link } from "@/components/i18n/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { DemoNote } from "@/components/devices/demo-note";
import { FinalCta } from "@/components/home/final-cta";
import { PageIntro } from "@/components/layout/page-intro";
import { blogPath, blogPosts, getBlogPost, hasEnglishBody, localizeBlog } from "@/lib/catalog";
import { getI18n } from "@/lib/i18n-server";
import { localeTag, localizePath } from "@/lib/i18n";
import { blogPriceBlock } from "@/lib/blog-repairs";
import { PriceTable } from "@/components/repairs/price-table";
import { articleJsonLd, pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/ui/json-ld";
import { embedVideos } from "@/lib/video-embed";
import { BlogPriceList } from "@/components/blog/blog-price-list";
import Image, { type StaticImageData } from "next/image";
import hydrogelIcon from "@/assets/page-icons/blog-hydrogel.png";

/** Illustration next to the title of some posts, as on the info pages (sent by Martijn; hydrogel logo e-mail 2026-12-03). */
const POST_ICONS: Record<string, StaticImageData> = {
  "flexible-hydrogel-screen-protectors": hydrogelIcon,
};

// Blog posts keep their original URL (/blog-post/<slug>). Unknown slugs get a real 404 from src/proxy.ts.
export const instant = false;

export function generateStaticParams() {
  return blogPosts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/blog-post/[slug]">): Promise<Metadata> {
  const { locale } = await getI18n();
  const found = getBlogPost((await params).slug);
  if (!found) return {};
  const post = localizeBlog(found, locale);
  return pageMetadata({
    title: ((locale === "nl" || hasEnglishBody(post.slug)) && post.seo?.title) || post.title,
    description: ((locale === "nl" || hasEnglishBody(post.slug)) && post.seo?.description) || post.excerpt || post.title,
    path: blogPath(post.slug),
    locale,
    image: post.shareImage,
  });
}

/** English bodies are written with Dutch internal paths (as in the data); point those links at the /en URLs. */
const localizeLinks = (html: string) =>
  html.replace(/href="(\/(?!images\/|wp-content\/|en\/)[^"]*)"/g, (_, path: string) => `href="${localizePath(path, "en")}"`);

export default async function BlogPostPage({ params }: PageProps<"/[lang]/blog-post/[slug]">) {
  const { locale, t } = await getI18n();
  const found = getBlogPost((await params).slug);
  if (!found) notFound();
  const post = localizeBlog(found, locale);
  // One fitting price block; posts with their own price list already have one.
  const block = post.priceList ? null : blogPriceBlock(found.title, locale);
  const date = (iso: string) => new Date(iso).toLocaleDateString(localeTag[locale], { day: "numeric", month: "long", year: "numeric" });

  return (
    <>
      <JsonLd data={articleJsonLd({ title: post.title, description: post.excerpt, path: localizePath(blogPath(post.slug), locale), publishedAt: post.publishedAt, updatedAt: post.updatedAt, locale, image: post.shareImage })} />
      <PageIntro
        crumbs={[
          { name: "Blog", href: "/blog-post" },
          { name: post.title, href: blogPath(post.slug) },
        ]}
        eyebrow="Blog"
        title={post.title}
        intro={
          <>
            {post.excerpt}
            <span className="mt-4 block text-base">
              {t("Door ", "By ")}
              <Link href="/over-ons" className="font-medium text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink">
                Martijn
              </Link>
              {t(", reparateur", ", repair technician")}
              {post.publishedAt && <> · <time dateTime={post.publishedAt}>{date(post.publishedAt)}</time></>}
              {post.updatedAt && post.publishedAt && post.updatedAt > post.publishedAt && (
                <> · {t("bijgewerkt op ", "updated on ")}<time dateTime={post.updatedAt}>{date(post.updatedAt)}</time></>
              )}
            </span>
          </>
        }
        aside={
          POST_ICONS[post.slug] && (
            <div className="tone-light mx-auto grid size-40 place-items-center rounded-[var(--radius-panel)] bg-white p-4 shadow-[var(--shadow-lift)] sm:size-48 lg:size-56">
              <Image src={POST_ICONS[post.slug]} alt="" sizes="(min-width: 1024px) 14rem, 12rem" className="h-full w-full object-contain" />
            </div>
          )
        }
      />
      <article className="py-10 lg:py-14">
        <div className="container-page max-w-[42rem]">
          {/* bodyHtml was sanitised at import (scripts/migration/wordpress/content.ts): text, headings, lists and links only. */}
          {post.bodyHtml && (locale === "nl" || hasEnglishBody(post.slug)) ? (
            <div className="article" dangerouslySetInnerHTML={{ __html: embedVideos(locale === "nl" ? post.bodyHtml : localizeLinks(post.bodyHtml)).replace(/[✔✓]/g, '<span class="check-glyph">$&</span>') }} />
          ) : (
            <>
              <div className="space-y-5 text-base leading-relaxed text-muted">
                {post.summary.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
              {post.bodyHtml ? (
                <section className="mt-12 border-t border-line pt-10">
                  <h2 className="text-title font-semibold text-ink">Full article (in Dutch)</h2>
                  <p className="mt-2 text-sm text-muted">The summary above is our translation; the full post is available in Dutch only.</p>
                  <div lang="nl" className="article mt-6" dangerouslySetInnerHTML={{ __html: embedVideos(post.bodyHtml).replace(/[✔✓]/g, '<span class="check-glyph">$&</span>') }} />
                </section>
              ) : (
                <DemoNote className="mt-10">
                  {t(
                    "Dit is een samenvatting van het huidige bericht. De volledige tekst wordt bij de migratie overgenomen, op dezelfde URL.",
                    "This is a summary of the current (Dutch) post, translated by us. The full text follows with the migration.",
                  )}
                </DemoNote>
              )}
            </>
          )}
          {post.priceList && <BlogPriceList list={post.priceList} className="mt-12" />}
          {block && (
            <PriceTable
              className="mt-12"
              title={block.title}
              rows={block.rows}
              footer={
                <Link href={block.more.href} className="inline-flex items-center gap-1.5 font-medium text-accent-strong hover:text-accent">
                  {block.more.label}
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
              }
            />
          )}
          <Link href="/blog-post" className="mt-12 inline-flex items-center gap-2 font-medium text-accent-strong hover:text-accent">
            <ArrowLeft className="size-4" aria-hidden />
            {t("Alle berichten", "All posts")}
          </Link>
        </div>
      </article>
      {/* "Binnen 30 minuten" is for phones: not below a post about MacBooks or tablets. */}
      <FinalCta quick={!/macbook|ipad|tablet|waterschade/i.test(found.title)} />
    </>
  );
}
