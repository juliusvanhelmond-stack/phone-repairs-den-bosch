type Day = { nl: string; closed: boolean; closes: string };

/**
 * Closing times as a phrase, from the opening hours in the CMS (Martijn, 2026-12-30): "van maandag tot en met donderdag
 * tot 20:00 uur, op zaterdag en zondag tot 17:00 uur". Days that are closed are left out. `days` run Monday to Sunday.
 */
export function hoursText(days: Day[]): string {
  const runs: { names: string[]; closes: string }[] = [];
  days.forEach((d, i) => {
    if (d.closed) return;
    const run = runs.at(-1);
    if (run && run.closes === d.closes && !days[i - 1].closed) run.names.push(d.nl.toLowerCase());
    else runs.push({ names: [d.nl.toLowerCase()], closes: d.closes });
  });
  return runs
    .map(({ names, closes }) => `${names.length > 2 ? `van ${names[0]} tot en met ${names.at(-1)}` : `op ${names.join(" en ")}`} tot ${closes} uur`)
    .join(", ");
}
