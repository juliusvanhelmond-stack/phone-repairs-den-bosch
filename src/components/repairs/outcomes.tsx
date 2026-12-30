import { Check, Cpu, Wrench } from "lucide-react";
import { checkmarks } from "@/components/ui/linked-text";

const LOOK = [
  { Icon: Check, tone: "bg-accent-soft text-accent-strong" },
  { Icon: Wrench, tone: "bg-warning-soft text-warning" },
  { Icon: Cpu, tone: "bg-canvas text-ink ring-1 ring-line" },
];

/** The three possible outcomes after chemical cleaning, between lines (no cards inside the card). */
/** Each item reads "Title – text". */
export function Outcomes({ items }: { items: string[] }) {
  return (
    <div className="@container mt-5">
      <ol className="grid gap-x-8 @2xl:grid-cols-3">
        {items.map((text, i) => {
          const { Icon, tone } = LOOK[i];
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
    </div>
  );
}
