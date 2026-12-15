/** Profile links. Leave one as "" to hide it everywhere. */
const links: Record<"linkedin" | "scholar" | "orcid" | "dblp" | "github" | "university", string> = {
  linkedin: "https://www.linkedin.com/in/eoanodea/",
  scholar: "https://scholar.google.com/citations?user=MSJdQmQAAAAJ",
  orcid: "https://orcid.org/0009-0009-0469-1092",
  /** e.g. https://dblp.org/pid/123/4567 once dblp has an author page. */
  dblp: "",
  github: "https://github.com/eoanodea",
  university: "https://research.rug.nl/en/persons/eoan-odea/",
};

export const profile = {
  name: "Eoan O'Dea",
  tagline: "Software should know what it costs to run.",
  /** Word in the tagline shown in the accent colour. */
  taglineAccent: "costs",
  orcid: "0009-0009-0469-1092",
  links,
  /** Shown once, at the very bottom of every page, and used in the Person JSON-LD. */
  wikidata: "https://www.wikidata.org/wiki/Q137781056",
} as const;
