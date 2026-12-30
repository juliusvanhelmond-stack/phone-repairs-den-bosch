import type { Metadata } from "next";
import { Download } from "lucide-react";
import { PageIntro } from "@/components/layout/page-intro";
import { Button } from "@/components/ui/button";
import legal from "@/data/generated/legal.json";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

type LegalId = keyof typeof legal;
const PATHS: Record<LegalId, string> = { "algemene-voorwaarden": site.legal.terms, privacyverklaring: site.legal.privacy };

export const legalMetadata = (id: LegalId): Metadata =>
  pageMetadata({ title: legal[id].title, description: legal[id].description, path: PATHS[id], locale: "nl" });

/** Terms or privacy statement as an ordinary page, with the PDF as a download. Dutch only: the English URL redirects here. */
export function LegalPage({ id }: { id: LegalId }) {
  const doc = legal[id];
  const contents = (
    <ol className="mt-3 space-y-1">
      {doc.headings.map((h) => (
        <li key={h.id}>
          <a href={`#${h.id}`} className="block py-1.5 text-accent-strong hover:text-accent hover:underline">
            {h.text}
          </a>
        </li>
      ))}
    </ol>
  );
  return (
    <>
      <PageIntro crumbs={[{ name: doc.title, href: PATHS[id] }]} title={doc.title} intro={`${doc.version}.`}>
        <Button asChild variant="secondary">
          <a href={doc.pdf} download>
            <Download aria-hidden />
            Download als PDF
          </a>
        </Button>
      </PageIntro>
      <div className="container-page grid gap-8 py-10 lg:grid-cols-[17rem_minmax(0,46rem)] lg:gap-16 lg:py-14">
        <details className="rounded-[var(--radius-card)] bg-surface p-5 ring-1 ring-line lg:hidden">
          <summary className="cursor-pointer font-semibold text-ink">Inhoud</summary>
          {contents}
        </details>
        <nav aria-label="Inhoud" className="self-start max-lg:hidden lg:sticky lg:top-28">
          <p className="font-semibold text-ink">Inhoud</p>
          {contents}
        </nav>
        <article className="article" dangerouslySetInnerHTML={{ __html: doc.bodyHtml }} />
      </div>
    </>
  );
}
