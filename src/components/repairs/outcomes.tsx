import { ArrowRight, BadgeCheck, Check, CircleQuestionMark, Cpu, Recycle, Wrench } from "lucide-react";
import { Link } from "@/components/i18n/link";
import { checkmarks } from "@/components/ui/linked-text";

const LOOK = [
  { Icon: Check, tone: "bg-accent-soft text-accent-strong" },
  { Icon: Wrench, tone: "bg-warning-soft text-warning" },
  { Icon: Cpu, tone: "bg-canvas text-ink ring-1 ring-line" },
];

/** The part qualities in the shop's fixed order: service pack, pulled, not from Apple. */
const PARTS = [
  { Icon: BadgeCheck, tone: "bg-accent-soft text-accent-strong" },
  { Icon: Recycle, tone: "bg-accent-soft text-accent-strong" },
  { Icon: CircleQuestionMark, tone: "bg-canvas text-ink ring-1 ring-line" },
];

/**
 * Three things side by side between lines (no cards inside the card): the possible outcomes after chemical cleaning, or
 * the part qualities, with links to their own pages. Each item reads "Title – text".
 */
export function Outcomes({ items, partLinks }: { items: string[]; partLinks?: { label: string; href: string }[] }) {
  return (
    <div className="@container mt-5">
      <ol className="grid gap-x-8 @2xl:grid-cols-3">
        {items.map((text, i) => {
          const { Icon, tone } = (partLinks ? PARTS : LOOK)[i];
          const [title, ...rest] = text.split(" – ");
          return (
            <li key={text} className="flex gap-4 border-t border-line py-5 @2xl:flex-col">
              <span className={`grid size-11 shrink-0 place-items-center rounded-full ${tone}`}>
                <Icon className="size-5" aria-hidden />
              </span>
              <span className="block">
                <span className="block font-semibold text-ink">{title}</span>
                <span className="mt-1 block text-base leading-relaxed text-ink-soft">{checkmarks(rest.join(" – "))}</span>
              </span>
            </li>
          );
        })}
      </ol>
      {partLinks && (
        <ul className="flex flex-wrap gap-x-8 gap-y-3 border-t border-line pt-5">
          {partLinks.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="inline-flex items-center gap-1.5 font-medium text-accent-strong hover:underline">
                {l.label}
                <ArrowRight className="size-4 shrink-0" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
