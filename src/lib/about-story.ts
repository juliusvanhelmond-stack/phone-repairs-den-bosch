export type StoryPart = { heading?: string; paragraphs: string[] };

/**
 * Splits the shop's "Over ons" story (CMS, blank line between paragraphs) into parts for the layout. A line in
 * capitals is a subheading, shown in normal case like every heading on the site; the paragraph where Martijn
 * starts telling in the first person opens a part of its own.
 */
// shortcut: a brand name in a capitals heading loses its capital (IPHONE → iphone); needs a heading field in the CMS then.
export function storyParts(story: string): StoryPart[] {
  const parts: StoryPart[] = [{ paragraphs: [] }];
  for (const raw of story.split(/\n\s*\n/)) {
    const p = raw.replace(/\s*\n\s*/g, " ").trim();
    if (!p) continue;
    if (/\p{L}/u.test(p) && p === p.toUpperCase()) parts.push({ heading: p[0] + p.slice(1).toLowerCase(), paragraphs: [] });
    else if (parts.length === 1 && /^(Mijn passie|My passion)/.test(p)) parts.push({ paragraphs: [p] });
    else parts[parts.length - 1].paragraphs.push(p);
  }
  return parts;
}
