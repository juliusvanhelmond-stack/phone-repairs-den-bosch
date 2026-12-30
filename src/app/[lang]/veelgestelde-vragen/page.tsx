import type { Metadata } from "next";
import { FaqAccordion } from "@/components/home/faq";
import { FaqSearch } from "@/components/home/faq-search";
import { JsonLd } from "@/components/ui/json-ld";
import { FAQ_GROUPS } from "@/lib/faq-groups";
import { whatsappHref } from "@/lib/site";
import { FinalCta } from "@/components/home/final-cta";
import { PageIntro } from "@/components/layout/page-intro";
import { Link } from "@/components/i18n/link";
import { ArrowRight } from "lucide-react";
import { faqs, faqTopicPages, localizeFaq, localizeLanding } from "@/lib/catalog";
import { getI18n } from "@/lib/i18n-server";
import { WhatsAppCard } from "@/components/contact/whatsapp-card";
import { faqJsonLd, pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  return pageMetadata({
    title: t("Veelgestelde vragen", "Frequently asked questions"),
    description: t(
      "Antwoorden op veelgestelde vragen over reparaties, afspraken, onderdelen en waterschade bij Phone Repairs in Den Bosch.",
      "Answers to frequently asked questions about repairs, appointments, parts and water damage at Phone Repairs in Den Bosch.",
    ),
    path: "/veelgestelde-vragen",
    locale,
  });
}

export default async function FaqPage() {
  const { locale, t } = await getI18n();
  // Per subject (CMS field "Onderwerp"); a question without one lands in the last group.
  const items = faqs.map((f) => localizeFaq(f, locale));
  const rest = FAQ_GROUPS[FAQ_GROUPS.length - 1].id;
  const groups = FAQ_GROUPS.map((g) => ({ ...g, name: t(g.nl, g.en), items: items.filter((f) => (f.group ?? rest) === g.id) })).filter((g) => g.items.length);
  const message = t("Hoi Phone Repairs, ik heb een vraag.", "Hi Phone Repairs, I have a question.");
  return (
    <>
      <PageIntro
        crumbs={[{ name: t("Veelgestelde vragen", "FAQ"), href: "/veelgestelde-vragen" }]}
        title={t("Veelgestelde vragen", "Frequently asked questions")}
        // Martijn Derks, e-mail 2 December 2026: his wording.
        intro={t(
          "Wil je weten hoe je een afspraak maakt, hoelang een reparatie duurt of welke onderdelen ik gebruik? Hier vind je antwoorden op veelgestelde vragen, zodat je weet wat je kunt verwachten. Staat je vraag er niet bij of twijfel je welke reparatie nodig is? Stuur me een WhatsApp bericht of bel me. Ik denk met je mee en help je verder.",
          "Want to know how to make an appointment, how long a repair takes or which parts I use? Here you will find answers to frequently asked questions, so you know what to expect. Is your question not listed, or are you not sure which repair you need? Send me a WhatsApp message or give me a call. I will think along with you and help you further.",
        )}
      />
      <section className="py-10 lg:py-14">
        <div className="container-page">
          <FaqSearch whatsapp={whatsappHref(message)}>
            <nav aria-label={t("Onderwerpen", "Subjects")} className="mt-4">
              <ul className="flex flex-wrap gap-2">
                {groups.map((g) => (
                  <li key={g.id}>
                    <a
                      href={`#${g.id}`}
                      className="flex min-h-11 items-center rounded-full bg-surface px-4 text-sm font-medium text-ink ring-1 ring-line transition-colors ring-inset hover:text-accent-strong hover:ring-accent"
                    >
                      {g.name}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </FaqSearch>
          <div id="vragen" className="mt-10 grid gap-x-16 gap-y-12 lg:grid-cols-2 lg:items-start">
            {groups.map((g) => (
              <section key={g.id} id={g.id} data-faq-group aria-labelledby={`${g.id}-titel`} className="scroll-mt-28 [&_h3_button]:py-4">
                <h2 id={`${g.id}-titel`} className="mb-4 text-title font-semibold text-ink">
                  {g.name}
                </h2>
                <FaqAccordion items={g.items} />
              </section>
            ))}
          </div>
          <JsonLd data={faqJsonLd(groups.flatMap((g) => g.items))} />
          <div className="mt-12 grid gap-x-16 gap-y-12 lg:grid-cols-2 lg:items-start">
            <WhatsAppCard message={message} />
            <div>
              <h2 className="text-title font-semibold text-ink">{t("Meer informatie", "More information")}</h2>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                {faqTopicPages.map((page) => localizeLanding(page, locale)).map((p) => (
                  <li key={p.id}>
                    <Link
                      href={p.path}
                      className="group flex h-full items-center justify-between gap-4 rounded-[var(--radius-card)] bg-surface p-6 ring-1 ring-line transition-shadow hover:shadow-[var(--shadow-lift)]"
                    >
                      <span>
                        <span className="block font-semibold text-ink">{p.title}</span>
                        <span className="mt-1 block text-sm text-muted">{p.intro}</span>
                      </span>
                      <ArrowRight className="size-5 shrink-0 text-accent-strong transition-transform group-hover:translate-x-1" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
      <FinalCta />
    </>
  );
}
