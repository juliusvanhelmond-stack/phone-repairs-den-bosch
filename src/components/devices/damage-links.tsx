"use client";

import { Command } from "cmdk";
import { ChevronRight, FileText, Wrench } from "lucide-react";
import { Link } from "@/components/i18n/link";
import { useI18n } from "@/components/i18n/locale-provider";
import type { DamageLink } from "@/lib/damage-search";

const rowClass = "flex min-h-12 cursor-pointer items-center gap-3 px-4 py-3 text-left data-[selected=true]:bg-accent-soft hover:bg-accent-soft";

/** Pages and blogs above the search results. Inside the model search they are cmdk items (arrow keys and Enter work). */
export function DamageLinks({ links, onSelect }: { links: DamageLink[]; onSelect?: (path: string) => void }) {
  const { t } = useI18n();
  return links.map((l) => {
    const Icon = l.kind === "page" ? Wrench : FileText;
    const body = (
      <>
        <Icon className="size-5 shrink-0 text-accent-strong" aria-hidden />
        <span className="min-w-0 flex-1">
          <span className="block font-semibold text-ink">{t(l.nl, l.en)}</span>
          <span className="block text-xs text-muted">{l.kind === "page" ? t("Reparatie", "Repair") : "Blog"}</span>
        </span>
        <ChevronRight className="size-4 shrink-0 text-muted" aria-hidden />
      </>
    );
    return onSelect ? (
      <Command.Item key={l.path} value={l.path} onSelect={() => onSelect(l.path)} className={rowClass}>
        {body}
      </Command.Item>
    ) : (
      <Link key={l.path} href={l.path} className={rowClass}>
        {body}
      </Link>
    );
  });
}
