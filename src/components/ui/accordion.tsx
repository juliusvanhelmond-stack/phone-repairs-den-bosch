"use client";

import { Accordion as AccordionPrimitive } from "radix-ui";
import { Plus } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const Accordion = AccordionPrimitive.Root;

export function AccordionItem({ className, ...props }: ComponentProps<typeof AccordionPrimitive.Item>) {
  return <AccordionPrimitive.Item className={cn("border-b border-line", className)} {...props} />;
}

export function AccordionTrigger({
  className,
  children,
  ...props
}: ComponentProps<typeof AccordionPrimitive.Trigger>) {
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        className={cn(
          "group flex flex-1 items-center justify-between gap-6 py-6 text-left text-[1.0625rem] font-medium tracking-tight text-ink transition-colors hover:text-accent",
          className,
        )}
        {...props}
      >
        {children}
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-mist ring-1 ring-line transition-colors group-data-[state=open]:bg-accent group-data-[state=open]:text-white group-data-[state=open]:ring-accent">
          <Plus className="size-4 transition-transform duration-300 group-data-[state=open]:rotate-45" aria-hidden />
        </span>
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

export function AccordionContent({
  className,
  children,
  ...props
}: ComponentProps<typeof AccordionPrimitive.Content>) {
  return (
    // Always in the HTML, so search engines and AI assistants can read the closed answers too (2026-12-29).
    <AccordionPrimitive.Content
      forceMount
      className="grid transition-[grid-template-rows,visibility] duration-300 ease-out data-[state=closed]:invisible data-[state=closed]:grid-rows-[0fr] data-[state=open]:grid-rows-[1fr] motion-reduce:transition-none noscript:data-[state=closed]:visible noscript:data-[state=closed]:grid-rows-[1fr]"
      {...props}
    >
      <div className="min-h-0 overflow-hidden">
        <div className={cn("max-w-2xl pb-6 text-[0.975rem] leading-relaxed text-muted", className)}>{children}</div>
      </div>
    </AccordionPrimitive.Content>
  );
}
