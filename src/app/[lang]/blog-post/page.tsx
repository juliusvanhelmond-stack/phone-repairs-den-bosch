import type { Metadata } from "next";
import { Link } from "@/components/i18n/link";
import { ArrowRight } from "lucide-react";
import { BlogFilter } from "@/components/blog/blog-filter";
import { DemoNote } from "@/components/devices/demo-note";
import { FinalCta } from "@/components/home/final-cta";
import { PageIntro } from "@/components/layout/page-intro";
import { IconTile } from "@/components/ui/icon-tile";
import { blogPath, blogPosts, isDutchOnly, localizeBlog } from "@/lib/catalog";
import { BLOG_TOPICS } from "@/lib/blog-topics";
import { getI18n } from "@/lib/i18n-server";
import { pageMetadata } from "@/lib/seo";
// Sent by Martijn (e-mail 2026-12-02, placement corrected 2026-12-03).
import blogIcon from "@/assets/page-icons/blog-overzicht.png";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  return pageMetadata({
    title: t("Blog: tips over je telefoon en batterij", "Blog: tips for your phone and battery"),
    description: t(
      "Praktische tips van Phone Repairs in Den Bosch over waterschade, batterijen, schermen en het beschermen van je telefoon.",
      "Practical tips from Phone Repairs in Den Bosch on water damage, batteries, screens and protecting your smartphone.",
    ),
    path: "/blog-post",
    locale,
  });
}

export default async function BlogIndexPage() {
  const { locale, t } = await getI18n();
  // English lists only translated posts; the others are Dutch only (SEO advice HV Media, 2026-12-03).
  const posts = blogPosts.filter((p) => locale === "nl" || !isDutchOnly(blogPath(p.slug))).map((p) => localizeBlog(p, locale));
  return (
    <>
      <PageIntro
        crumbs={[{ name: "Blog", href: "/blog-post" }]}
        title={t("Tips en uitleg", "Tips and explanations")}
        intro={t(
          "Over waterschade, batterijen, schermen en hoe je je toestel heel houdt.",
          "About water damage, batteries, screens and how to keep your device in one piece.",
        )}
        aside={
          <IconTile src={blogIcon} />
        }
      >
        <DemoNote className="max-w-2xl">
          {t(
            "Het blogarchief houdt zijn huidige URL (/blog-post/). Hier staan de berichten die nu bekend zijn; het volledige archief komt mee bij de migratie.",
            "The Dutch blog archive keeps its current URL (/blog-post/). These are the posts known so far; the full archive follows with the migration. English texts are our translations.",
          )}
        </DemoNote>
      </PageIntro>
      <section className="py-10 lg:py-14">
        <div className="container-page">
          <h2 className="sr-only">{t("Alle berichten", "All posts")}</h2>
          <BlogFilter
            label={t("Kies een onderwerp", "Choose a subject")}
            all={t("Alles", "All")}
            topics={BLOG_TOPICS.filter((topic) => posts.some((p) => p.topic === topic.id)).map((topic) => ({ id: topic.id, name: t(topic.nl, topic.en) }))}
          />
          <ul id="berichten" className="mt-6 grid gap-3 md:grid-cols-2 lg:grid-cols-3 lg:gap-4">
            {posts.map((post, i) => (
              <li key={post.id} data-topic={post.topic ?? ""}>
                {/* Phones: small picture beside the title, so the list stays short; from md the picture sits on top. */}
                <Link
                  href={blogPath(post.slug)}
                  className="group flex h-full items-start gap-4 rounded-[var(--radius-card)] bg-surface p-4 ring-1 ring-line transition-[box-shadow,transform] duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-lift)] md:flex-col md:items-stretch md:gap-0 md:overflow-hidden md:p-0"
                >
                  {post.cardImage && (
                    // eslint-disable-next-line @next/next/no-img-element -- small WebP made at build time
                    <img src={post.cardImage} alt="" width={640} height={360} loading={i < 3 ? "eager" : "lazy"} decoding="async" className="aspect-video w-28 max-[22rem]:w-20 shrink-0 rounded-xl bg-mist object-cover sm:w-44 md:w-full md:rounded-none" />
                  )}
                  <div className="min-w-0 md:flex md:flex-1 md:flex-col md:p-6">
                    <h3 className="text-base leading-snug font-semibold text-ink md:text-title">{post.title}</h3>
                    {post.excerpt && <p className="mt-1 line-clamp-2 text-sm text-ink-soft md:mt-3 md:line-clamp-3 md:text-base md:leading-relaxed">{post.excerpt}</p>}
                    <span className="mt-auto hidden items-center pt-5 gap-2 text-sm font-medium text-accent-strong md:inline-flex">
                      {t("Lees meer", "Read more")}
                      <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <FinalCta />
    </>
  );
}
