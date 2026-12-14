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

/** "Roberta Capuano" -> "Capuano, R." */
function shortName(name: string): string {
  const parts = name.trim().split(/\s+/);
  const last = parts.pop() ?? name;
  const initials = parts.map((p) => `${p.charAt(0)}.`).join(" ");
  return initials ? `${last}, ${initials}` : last;
}

/** A one-line APA-style citation, for places too small for BibTeX. */
export function toShortCitation(pub: Pub): string {
  const names = pub.authors.map(shortName);
  const authors =
    names.length > 2
      ? `${names.slice(0, -1).join(", ")}, & ${names.at(-1) ?? ""}`
      : names.join(" & ");
  const doi = pub.doi ? ` https://doi.org/${pub.doi}` : "";
  return `${authors} (${String(pub.year)}). ${pub.title}. ${pub.venue}.${doi}`;
}
