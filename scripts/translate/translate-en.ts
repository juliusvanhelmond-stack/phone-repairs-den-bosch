/**
 * Automatic Dutch -> English translation of new or changed CMS texts (blog posts, FAQs, service/FAQ pages).
 * Run: `npm run translate` (needs ANTHROPIC_API_KEY; without it the script does nothing and exits 0).
 *
 * Rules: a translation that was written by hand is never touched. Only translations made by this script
 * (listed in src/content/translation-state.json with a hash of the Dutch source) are redone when the Dutch changes.
 * Area pages stay Dutch on purpose. Output goes to src/content/blog-en/<slug>.md and src/data/translations/en.json.
 */
/* eslint-disable @typescript-eslint/no-explicit-any -- model output is untyped, checked by hand below */
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import yaml from "js-yaml";

const ROOT = process.cwd();
const STATE_FILE = join(ROOT, "src/content/translation-state.json");
const EN_FILE = join(ROOT, "src/data/translations/en.json");
const BLOG_DIR = join(ROOT, "src/content/blog");
const BLOG_EN_DIR = join(ROOT, "src/content/blog-en");
const MODEL = process.env.TRANSLATE_MODEL ?? "claude-sonnet-5-5";
const API = (process.env.ANTHROPIC_BASE_URL ?? "https://api.anthropic.com") + "/v1/messages";

const SYSTEM = `You translate website texts of Phone Repairs, a phone repair shop in Den Bosch (Netherlands), from Dutch to natural, friendly British English.
Rules:
- Keep the tone ("je" becomes "you"), keep meaning and facts exactly. Never add, remove or change prices, numbers, phone numbers, URLs or claims. Copy codes such as {prijs:waterschade|€60} unchanged.
- Keep brand and model names (iPhone, Samsung Galaxy, WhatsApp, ...), "Phone Repairs" and "Den Bosch" as they are.
- The shop is one person, Martijn, writing in the first person: "I", "my", "me", never "we", "our", "us" for the shop. A general "we" (everybody) stays.
- In repairs, "back" / "achterkant" is always "back cover".
- Markdown: keep the structure, image links and link targets (internal links keep their Dutch path) unchanged; translate only the visible text.
- Keep headings without a full stop at the end.
Answer with one JSON object only (no code fence, no comment) with exactly the keys you are asked for.`;

const hash = (v: unknown) => createHash("sha256").update(JSON.stringify(v)).digest("hex").slice(0, 16);
const readJson = <T>(f: string, fallback: T): T => (existsSync(f) ? (JSON.parse(readFileSync(f, "utf8")) as T) : fallback);
const writeJson = (f: string, v: unknown) => writeFileSync(f, JSON.stringify(v, null, 2) + "\n");

async function ask(keys: string, payload: unknown): Promise<Record<string, any>> {
  const res = await fetch(API, {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": process.env.ANTHROPIC_API_KEY!, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 32000,
      system: SYSTEM,
      messages: [{ role: "user", content: `Translate the values of this JSON to English. Return a JSON object with the keys: ${keys}.\n\n${JSON.stringify(payload)}` }],
    }),
  });
  if (!res.ok) throw new Error(`API ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const text = ((await res.json()) as { content: { text?: string }[] }).content.map((c) => c.text ?? "").join("");
  const json = text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1);
  return JSON.parse(json);
}

const need = (cond: unknown, msg: string) => {
  if (!cond) throw new Error(msg);
};

type Job = { key: string; source: unknown; run: () => Promise<void> };
const state = readJson<Record<string, string>>(STATE_FILE, {});
const en = readJson<Record<string, Record<string, any>>>(EN_FILE, {});
const jobs: Job[] = [];

/** Queue a job when there is no English yet, or when our own earlier translation is out of date. */
function queue(key: string, exists: boolean, source: unknown, run: () => Promise<void>) {
  const h = hash(source);
  if (exists ? state[key] && state[key] !== h : true) jobs.push({ key, source: h, run });
}

// --- Blog posts: src/content/blog/<slug>.mdoc -> src/content/blog-en/<slug>.md
for (const f of existsSync(BLOG_DIR) ? readdirSync(BLOG_DIR).filter((n) => /\.(mdoc|md)$/.test(n)) : []) {
  const slug = f.replace(/\.(mdoc|md)$/, "");
  const raw = readFileSync(join(BLOG_DIR, f), "utf8");
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) continue;
  const front = yaml.load(m[1]) as Record<string, any>;
  const body = m[2].trim();
  const target = join(BLOG_EN_DIR, `${slug}.md`);
  queue(`blog/${slug}`, existsSync(target), [front.title, front.excerpt, front.seo, body], async () => {
    const out = await ask("title, excerpt, seoTitle, seoDescription, body (markdown)", {
      title: front.title,
      excerpt: front.excerpt ?? "",
      seoTitle: front.seo?.title ?? "",
      seoDescription: front.seo?.description ?? "",
      body,
    });
    need(typeof out.title === "string" && typeof out.body === "string" && out.body.length > body.length / 4, "blog: incomplete translation");
    const head: Record<string, string> = { title: out.title };
    if (out.excerpt) head.excerpt = out.excerpt;
    if (out.seoTitle) head.seoTitle = out.seoTitle;
    if (out.seoDescription) head.seoDescription = out.seoDescription;
    writeFileSync(target, `---\n${yaml.dump(head, { lineWidth: -1 }).trimEnd()}\n---\n${out.body.trim()}\n`);
  });
}

// --- FAQ: src/content/faq/<id>.json -> en.json faqs
const FAQ_DIR = join(ROOT, "src/content/faq");
for (const f of existsSync(FAQ_DIR) ? readdirSync(FAQ_DIR).filter((n) => n.endsWith(".json")) : []) {
  const id = f.slice(0, -5);
  const faq = readJson<{ question: string; answer: string }>(join(FAQ_DIR, f), { question: "", answer: "" });
  if (!faq.question || !faq.answer) continue;
  queue(`faq/${id}`, !!en.faqs?.[id], faq, async () => {
    const out = await ask("question, answer (array of paragraphs)", { question: faq.question, answer: faq.answer.split(/\n\s*\n/) });
    need(typeof out.question === "string" && Array.isArray(out.answer) && out.answer.length, "faq: bad shape");
    (en.faqs ??= {})[id] = { question: out.question, answer: out.answer.map(String) };
  });
}

// --- Service and FAQ-topic pages: src/content/pages/<id>.json -> en.json landingPages (area pages stay Dutch)
const PAGES_DIR = join(ROOT, "src/content/pages");
for (const f of existsSync(PAGES_DIR) ? readdirSync(PAGES_DIR).filter((n) => n.endsWith(".json")) : []) {
  const id = f.slice(0, -5);
  const page = readJson<any>(join(PAGES_DIR, f), {});
  if (page.kind === "area" || !page.title) continue;
  const sections: any[] = page.sections ?? [];
  const text = {
    title: page.title,
    intro: page.intro ?? "",
    seoTitle: page.seo?.title ?? "",
    seoDescription: page.seo?.description ?? "",
    sections: sections.map(({ heading, intro, body, bullets, steps, prices }) => ({ heading, intro, body, bullets, steps, prices })),
    unconfirmed: page.unconfirmed ?? [],
  };
  queue(`page/${id}`, !!en.landingPages?.[id], text, async () => {
    const out = await ask(
      "eyebrow (1-3 word label, like the topic), title, intro, seoTitle (max 60 characters), seoDescription (max 160 characters), sections (same structure and same number of items, price amounts unchanged), unconfirmed",
      text,
    );
    need(Array.isArray(out.sections) && out.sections.length === sections.length, "page: section count differs");
    need(typeof out.title === "string" && typeof out.intro === "string", "page: bad shape");
    const merged = out.sections.map((s: any, i: number) => ({
      heading: String(s.heading ?? ""),
      intro: (s.intro ?? []).map(String),
      body: (s.body ?? []).map(String),
      bullets: (s.bullets ?? []).map(String),
      steps: (s.steps ?? []).map(String),
      // Amounts always come from the Dutch source.
      prices: (sections[i].prices ?? []).map((p: any, j: number) => ({ ...p, label: String(s.prices?.[j]?.label ?? p.label), ...(p.note ? { note: String(s.prices?.[j]?.note ?? p.note) } : {}) })),
      ...(sections[i].image ? { image: sections[i].image } : {}),
    }));
    const seo = { title: String(out.seoTitle || out.title).slice(0, 70), description: String(out.seoDescription || out.intro.split("\n")[0]).slice(0, 170) };
    (en.landingPages ??= {})[id] = { title: out.title, eyebrow: String(out.eyebrow ?? ""), intro: out.intro, seo, sections: merged, unconfirmed: (out.unconfirmed ?? []).map(String) };
  });
}

async function main() {
  if (!jobs.length) {
    console.log("translate: nothing to translate");
  } else if (!process.env.ANTHROPIC_API_KEY) {
    console.log(`translate: ${jobs.length} text(s) wait for a translation (${jobs.map((j) => j.key).join(", ")}), but ANTHROPIC_API_KEY is not set`);
  } else {
    let failed = 0;
    for (const job of jobs) {
      try {
      await job.run();
        state[job.key] = job.source as string;
        console.log(`translate: ${job.key} done`);
      } catch (e) {
        failed++;
        console.error(`translate: ${job.key} failed: ${(e as Error).message}`);
      }
    }
    writeJson(EN_FILE, en);
    writeJson(STATE_FILE, Object.fromEntries(Object.entries(state).sort(([a], [b]) => a.localeCompare(b))));
    if (failed) process.exitCode = 1;
  }

}
main();
