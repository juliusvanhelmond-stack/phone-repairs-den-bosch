/** The shop picks heading sizes freely in the CMS; on the page, under the h1, they go down one level at a time. */
export function headingLevels(html: string) {
  const open: number[] = [];
  return html.replace(/<(\/?)h([1-6])\b/g, (_m, slash: string, level: string) => {
    if (!slash) {
      while (open.length && open[open.length - 1] >= Number(level)) open.pop();
      open.push(Number(level));
    }
    return `<${slash}h${Math.min(open.length + 1, 6)}`;
  });
}
