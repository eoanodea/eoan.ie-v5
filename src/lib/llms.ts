/**
 * Builds /llms.txt and /llms-full.txt (https://llmstxt.org): a Markdown map of
 * the site for language models. Pure functions over plain data, so the pages
 * gather content at build time and this file stays testable without Astro.
 */

export interface LlmsLink {
  title: string;
  url: string;
  note?: string | undefined;
}

export interface LlmsSection {
  title: string;
  links: LlmsLink[];
}

export interface LlmsSite {
  name: string;
  summary: string;
  about: string[];
  sections: LlmsSection[];
}

/** One long-form entry in llms-full.txt, e.g. a project explainer. */
export interface LlmsDocument {
  title: string;
  url: string;
  meta: string[];
  body: string;
}

const oneLine = (s: string): string => s.replace(/\s+/g, " ").trim();

function linkLine(l: LlmsLink): string {
  const note = l.note === undefined || l.note.trim() === "" ? "" : `: ${oneLine(l.note)}`;
  return `- [${oneLine(l.title)}](${l.url})${note}`;
}

/** H1, blockquote summary, free paragraphs, then H2 sections of link lists, per the spec. */
export function renderLlmsTxt(site: LlmsSite): string {
  const parts = [`# ${site.name}`, `> ${oneLine(site.summary)}`, ...site.about.map(oneLine)];
  for (const s of site.sections) {
    if (s.links.length === 0) continue;
    parts.push(`## ${s.title}\n\n${s.links.map(linkLine).join("\n")}`);
  }
  return `${parts.join("\n\n")}\n`;
}

/** Demotes Markdown headings so a document's own sections nest under its H2. */
export function demoteHeadings(markdown: string, by = 2): string {
  let fenced = false;
  return markdown
    .split("\n")
    .map((line) => {
      if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
      if (fenced) return line;
      const m = /^(#{1,6})(\s.*)$/.exec(line);
      if (m === null) return line;
      const [, hashes = "", rest = ""] = m;
      return `${"#".repeat(Math.min(6, hashes.length + by))}${rest}`;
    })
    .join("\n");
}

/** Images point at build-time asset paths a model can't fetch, so keep only their alt text. */
export function imagesToText(markdown: string): string {
  return markdown.replace(/!\[([^\]]*)\]\([^)]*\)/g, (_, alt: string) =>
    alt.trim() === "" ? "" : `[Figure: ${oneLine(alt)}]`,
  );
}

/** llms.txt followed by every document in full, each under its own H2. */
export function renderLlmsFull(site: LlmsSite, docs: LlmsDocument[]): string {
  const head = renderLlmsTxt(site).trimEnd();
  const blocks = docs.map((d) => {
    const meta = [`Source: ${d.url}`, ...d.meta].map((m) => `- ${oneLine(m)}`).join("\n");
    return `## ${oneLine(d.title)}\n\n${meta}\n\n${demoteHeadings(imagesToText(d.body.trim()))}`;
  });
  return `${[head, "---", ...blocks].join("\n\n")}\n`;
}
