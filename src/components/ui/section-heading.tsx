import type { ReactNode } from "react";
import { TextIn } from "@/components/motion/text-in";
import { cn, tidy } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "left",
  tone = "light",
  className,
  as: Heading = "h2",
}: {
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  align?: "left" | "center";
  tone?: "light" | "dark";
  className?: string;
  as?: "h1" | "h2";
}) {
  return (
    <TextIn className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow && <p className={cn("eyebrow mb-4", tone === "dark" && "text-white")}>{eyebrow}</p>}
      <Heading
        className={cn(
          "text-headline font-semibold text-balance",
          tone === "dark" ? "text-white" : "text-ink",
        )}
      >
        {tidy(title)}
      </Heading>
      {intro && (
        <p
          className={cn(
            "mt-5 max-w-read text-base leading-relaxed text-pretty whitespace-pre-line",
            align === "center" && "mx-auto",
            tone === "dark" ? "text-neutral-300" : "text-ink-soft",
          )}
        >
          {tidy(intro)}
        </p>
      )}
    </TextIn>
  );
}
