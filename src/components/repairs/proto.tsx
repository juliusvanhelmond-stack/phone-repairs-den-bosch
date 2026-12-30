import { Check, Search, Wrench, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { RaisedEuro } from "@/components/repairs/row-badges";
import { tidy } from "@/lib/utils";

const Tile = ({ Icon, quiet }: { Icon: LucideIcon; quiet?: boolean }) => (
  <span className={`grid size-11 shrink-0 place-items-center rounded-full ${quiet ? "bg-canvas text-ink ring-1 ring-line" : "bg-accent-soft text-accent-strong"}`}>
    <Icon className="size-5" aria-hidden />
  </span>
);
const RESEARCH = "Ik onderzoek je toestel zorgvuldig en leg in begrijpelijke taal uit wat er aan de hand is, wat ik voor je kan betekenen en wat dat kost. Daarna beslis je zelf.";
const NO = "Je betaalt alleen de onderzoekskosten. De factuur krijg je bij het inleveren en betaal je vóór het onderzoek.";

const Points = ({ items, className = "" }: { items: string[]; className?: string }) => (
  <ul className={className}>
    {items.map((p) => (
      <li key={p} className="flex gap-2.5 text-base leading-normal text-ink">
        <Check className="mt-1 size-4 shrink-0 text-accent-strong" aria-hidden />
        <span className="text-balance">{tidy(p)}</span>
      </li>
    ))}
  </ul>
);

/** 1: the same three columns, text split into a lead and short points. */
function One() {
  const col = (Icon: LucideIcon, title: string, lead: React.ReactNode, points: string[], quiet = false) => (
    <li className="flex gap-4 border-t border-line py-5 @2xl:flex-col">
      <Tile Icon={Icon} quiet={quiet} />
      <div className="min-w-0">
        <p className="font-semibold text-ink">{title}</p>
        <p className="mt-1 text-base leading-relaxed text-muted">{lead}</p>
        {points.length > 0 && <Points items={points} className="mt-3 space-y-2" />}
      </div>
    </li>
  );
  return (
    <ol className="grid gap-x-8 @2xl:grid-cols-3">
      {col(Search, "Onderzoek en uitleg", RESEARCH, [])}
      {col(
        Wrench,
        "Wel repareren",
        <>
          Een moederbordreparatie kost{" "}
          <strong className="font-semibold whitespace-nowrap text-ink">
            vanaf <RaisedEuro price="€175" />
          </strong>
          .
        </>,
        ["Inclusief montage en btw", "De onderzoekskosten gaan eraf", "Meestal klaar in 3-5\u00a0werkdagen"],
      )}
      {col(X, "Niet repareren", NO, [], true)}
    </ol>
  );
}

const Research = ({ title }: { title: string }) => (
  <div className="flex gap-4 border-t border-line py-5">
    <Tile Icon={Search} />
    <div>
      <h3 className="font-semibold text-ink">{title}</h3>
      <p className="mt-1 max-w-read text-base leading-relaxed text-muted">{RESEARCH}</p>
    </div>
  </div>
);

/** 2: yes and no as two small price lists with matching rows. */
function Two() {
  const list = (Icon: LucideIcon, title: string, rows: [string, React.ReactNode, string?][], quiet = false) => (
    <div className="border-t border-line pt-5">
      <div className="flex items-center gap-4">
        <Tile Icon={Icon} quiet={quiet} />
        <h3 className="font-semibold text-ink">{title}</h3>
      </div>
      <dl className="mt-3 divide-y divide-line">
        {rows.map(([label, value, note]) => (
          <div key={label} className="flex items-baseline justify-between gap-4 py-3">
            <dt className="text-base text-muted">
              {label}
              {note && <span className="mt-0.5 block text-sm">{note}</span>}
            </dt>
            <dd className="shrink-0 text-right text-base font-semibold text-ink tabular-nums">{typeof value === "string" ? tidy(value) : value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
  return (
    <div>
      <Research title="Onderzoek en uitleg" />
      <div className="grid gap-x-12 gap-y-4 @2xl:grid-cols-2">
        {list(Wrench, "Wel repareren", [
          ["Reparatie", <span key="p">vanaf <span className="text-price font-bold"><RaisedEuro price="€175" /></span></span>, "Inclusief montage en btw"],
          ["Onderzoekskosten", "gaan eraf", "Trek ik van de reparatieprijs af"],
          ["Doorlooptijd", "3-5 werkdagen", "Voor de meeste reparaties"],
        ])}
        {list(
          X,
          "Niet repareren",
          [
            ["Onderzoekskosten", <RaisedEuro key="o" price="€49 tot €69" />, "Afhankelijk van je toestel"],
            ["Factuur", "vooraf betalen", "Krijg je bij het inleveren"],
          ],
          true,
        )}
      </div>
    </div>
  );
}

/** 3: the choice as one block, yes in green with the price in front. */
function Three() {
  return (
    <div>
      <Research title="Eerst onderzoek en uitleg" />
      <div className="grid overflow-hidden rounded-2xl ring-1 ring-line @2xl:grid-cols-[1.4fr_1fr]">
        <div className="bg-accent-soft p-5 @2xl:p-7">
          <h3 className="flex items-center gap-2.5 font-semibold text-accent-strong">
            <Wrench className="size-5" aria-hidden />
            Wel repareren
          </h3>
          <p className="mt-3 text-title font-bold text-ink tabular-nums">
            <span className="mr-1.5 text-base font-semibold tracking-normal">vanaf</span>
            <RaisedEuro price="€175" />
          </p>
          <p className="mt-1 text-base text-muted">Inclusief montage en btw</p>
          <Points items={["De onderzoekskosten gaan eraf", "Meestal klaar in 3-5\u00a0werkdagen"]} className="mt-4 grid gap-x-6 gap-y-2 @4xl:grid-cols-2" />
        </div>
        <div className="border-t border-line p-5 @2xl:border-t-0 @2xl:border-l @2xl:p-7">
          <h3 className="flex items-center gap-2.5 font-semibold text-ink">
            <X className="size-5" aria-hidden />
            Niet repareren
          </h3>
          <p className="mt-3 text-base leading-relaxed text-muted">{NO}</p>
        </div>
      </div>
    </div>
  );
}

export function Proto({ now }: { now: React.ReactNode }) {
  return (
    <>
      <div data-v="0">{now}</div>
      {[One, Two, Three].map((V, i) => (
        <div key={i} data-v={i + 1} style={{ display: "none" }} className="@container mt-5 hyphens-manual [&_*]:hyphens-manual">
          <V />
        </div>
      ))}
    </>
  );
}
