"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

/** Subject buttons above the blog overview (Martijn, 2026-12-30). They hide the posts the server rendered (`#berichten [data-topic]`), so every link stays in the HTML. */
export function BlogFilter({ topics, all, label }: { topics: { id: string; name: string }[]; all: string; label: string }) {
  const [active, setActive] = useState("");
  function pick(id: string) {
    setActive(id);
    document.querySelectorAll<HTMLElement>("#berichten [data-topic]").forEach((post) => {
      post.hidden = !!id && post.dataset.topic !== id;
    });
  }
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {[{ id: "", name: all }, ...topics].map((topic) => (
        <button
          key={topic.id}
          type="button"
          aria-pressed={active === topic.id}
          onClick={() => pick(topic.id)}
          className={cn(
            "min-h-11 rounded-full px-4 text-sm font-medium ring-1 transition-colors ring-inset",
            active === topic.id ? "bg-accent text-white ring-accent" : "bg-surface text-ink ring-line hover:text-accent-strong hover:ring-accent",
          )}
        >
          {topic.name}
        </button>
      ))}
    </div>
  );
}
