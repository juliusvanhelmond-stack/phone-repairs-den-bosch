"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { Link } from "@/components/i18n/link";
import { cn } from "@/lib/utils";

/** Footer links; on phones the group opens on a tap (the links are always in the HTML), from sm it is always open. */
export function FooterColumn({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="max-sm:border-b max-sm:border-white/15">
      <p className="mb-4 text-sm font-medium text-white max-sm:hidden">{title}</p>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex min-h-12 w-full items-center justify-between text-base font-medium text-white sm:hidden"
      >
        {title}
        <Plus className={cn("size-5 transition-transform motion-reduce:transition-none", open && "rotate-45")} aria-hidden />
      </button>
      <ul className={cn("text-base max-sm:pb-3 lg:space-y-2.5", !open && "max-sm:hidden noscript:block!")}>
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="transition-colors hover:text-accent-light max-lg:flex max-lg:min-h-11 max-lg:items-center">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
