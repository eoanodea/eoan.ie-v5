import type { CollectionEntry } from "astro:content";

type Pub = CollectionEntry<"publications">["data"];

const escape = (s: string): string => s.replace(/([{}&%$#_])/g, "\\$1");

function citeKey(pub: Pub): string {
  const first = (pub.authors[0] ?? "anon").split(" ").at(-1) ?? "anon";
  const word = pub.title.split(/\W+/).find((w) => w.length > 3) ?? "work";
  return `${first}${String(pub.year)}${word}`.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function toBibtex(pub: Pub): string {
  const entry =
    pub.type === "preprint" || pub.venueType === "repository"
      ? "misc"
      : pub.type === "article" || pub.type === "review"
        ? "article"
        : pub.type === "book-chapter"
          ? "incollection"
          : "inproceedings";
  const venueField =
    entry === "article" ? "journal" : entry === "misc" ? "howpublished" : "booktitle";
  const fields: [string, string][] = [
    ["title", `{${escape(pub.title)}}`],
    ["author", escape(pub.authors.join(" and "))],
    [venueField, escape(pub.venue)],
    ["year", String(pub.year)],
  ];
  if (pub.doi) fields.push(["doi", pub.doi]);
  fields.push(["url", pub.url]);
  const body = fields.map(([k, v]) => `  ${k} = {${v}}`).join(",\n");
  return `@${entry}{${citeKey(pub)},\n${body}\n}`;
}
