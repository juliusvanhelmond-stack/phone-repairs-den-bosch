import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { MessageCircle, Package } from "lucide-react";
// Sent by Martijn (e-mail 2026-12-06).
import accessoiresIcon from "@/assets/page-icons/accessoires.png";
import { PageIntro } from "@/components/layout/page-intro";
import { IconTile } from "@/components/ui/icon-tile";
import { ContactActions } from "@/components/contact/contact-actions";
import { RaisedEuro } from "@/components/repairs/row-badges";
import { ACCESSORIES_PATH, accessories, accessoriesPageText, hasAccessories, localizeAccessory } from "@/lib/accessories";
import { getI18n } from "@/lib/i18n-server";
import { pageMetadata } from "@/lib/seo";
import { whatsappHref } from "@/lib/site";

/*
 * Accessories the shop sells (client request 2026-12-02). Everything on this page is edited by the shop in
 * the CMS ("Accessoires" and "Accessoires: tekst bovenaan"); prices are shown exactly as typed. No online
 * ordering: each article has a WhatsApp button asking whether it is in stock.
 */

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();

  return pageMetadata({
    title: t("Accessoires: kabels, laders en headsets", "Accessories: cables, chargers and headsets"),
    description: t(
      "Oplaadkabels, snelladers, headsets en handige gadgets bij Phone Repairs in Den Bosch. Vraag via WhatsApp of iets op voorraad is.",
      "Charging cables, fast chargers, headsets and handy gadgets at Phone Repairs in Den Bosch. Ask on WhatsApp if something is in stock.",
    ),
    path: ACCESSORIES_PATH,
    locale,
  });
}

export default async function AccessoriesPage() {
  if (!hasAccessories) notFound();
  const { locale, t } = await getI18n();
  const text = accessoriesPageText(locale);
  const paragraphs = text.intro.split(/\n\s*\n/).map((p) => p.replace(/\s*\n\s*/g, " ").trim()).filter(Boolean);
  const ask = (name: string) =>
    whatsappHref(
      locale === "en"
        ? `Hi Phone Repairs, I'm interested in: ${name}. Is it in stock?`
        : `Hoi Phone Repairs, ik heb interesse in: ${name}. Is dit op voorraad?`,
    );
  return (
    <>
      <PageIntro
        crumbs={[{ name: text.title, href: ACCESSORIES_PATH }]}
        title={text.title}
        intro={paragraphs.length ? paragraphs.map((p, i) => (i ? <span key={p} className="mt-3 block">{p}</span> : <span key={p}>{p}</span>)) : undefined}
        aside={
          <IconTile src={accessoiresIcon} />
        }
      >
        <ContactActions />
      </PageIntro>
      <section className="py-10 lg:py-14">
        <ul className="container-page grid grid-cols-2 gap-3 max-[22rem]:grid-cols-1 sm:gap-4 md:grid-cols-3">
          {accessories.map((item) => {
            const a = localizeAccessory(item, locale);
            const href = ask(a.name);
            return (
              <li key={a.id} className="flex flex-col overflow-hidden rounded-[var(--radius-card)] bg-surface ring-1 ring-line">
                <div className="tone-light relative aspect-square bg-white">
                  {a.image ? (
                    <Image src={a.image} alt={a.name} fill sizes="(min-width: 1024px) 20rem, (min-width: 768px) 30vw, 50vw" className="object-contain p-4" />
                  ) : (
                    <Package className="absolute inset-0 m-auto size-12 text-muted" aria-hidden />
                  )}
                </div>
                <div className="flex flex-1 flex-col p-3 sm:p-5">
                  <h2 className="font-semibold wrap-break-word text-ink">{a.name}</h2>
                  <p className="mt-1 text-title font-bold text-ink tabular-nums"><RaisedEuro price={a.price ?? t("Prijs op aanvraag", "Price on request")} /></p>
                  {a.description && <p className="mt-2 text-base leading-relaxed whitespace-pre-line text-ink-soft">{a.description}</p>}
                  {href && (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-auto inline-flex items-center gap-2 pt-4 text-sm font-medium text-accent-strong hover:underline"
                    >
                      <MessageCircle className="size-4" aria-hidden />
                      WhatsApp me<span className="sr-only"> {t("over", "about")} {a.name}</span>
                    </a>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
