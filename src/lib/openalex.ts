/**
 * Pure transform from OpenAlex works to this site's publication records.
 * Ported from the FrameLab WordPress crawler (OpenAlex by ORCID, type filter,
 * repository-DOI exclusion, preprint/published dedupe by title).
 * No I/O here so it can be unit tested; scripts/crawl-publications.ts does the fetching.
 */

export const OPENALEX_TYPES = [
  "article",
  "conference-paper",
  "preprint",
  "review",
  "book-chapter",
] as const;

/** DOI prefixes of data/software repositories (Zenodo, figshare, OSF, Mendeley Data, Dryad). */
export const EXCLUDED_DOI_PREFIXES = ["10.5281/", "10.6084/", "10.17605/", "10.17632/", "10.5061/"];

export interface OpenAlexSource {
  display_name?: string | null;
  type?: string | null;
}

export interface OpenAlexLocation {
  landing_page_url?: string | null;
  pdf_url?: string | null;
  source?: OpenAlexSource | null;
}

export interface OpenAlexWork {
  id: string;
  doi?: string | null;
  display_name?: string | null;
  type: string;
  publication_date?: string | null;
  primary_location?: OpenAlexLocation | null;
  authorships?: { author: { display_name?: string | null; orcid?: string | null } }[];
}

export interface Publication {
  id: string;
  openalexId: string;
  doi: string | null;
  title: string;
  authors: string[];
  date: string;
  year: number;
  type: string;
  venue: string;
  /** OpenAlex source type: journal, conference, repository, book series... */
  venueType: string;
  url: string;
  pdfUrl: string | null;
  preprintUrl: string | null;
}

export interface Exclusion {
  openalexId: string;
  title: string;
  reason: string;
}

export function cleanDoi(doi: string | null | undefined): string | null {
  if (!doi) return null;
  return doi.replace(/^https?:\/\/(dx\.)?doi\.org\//i, "").toLowerCase();
}

export function titleKey(title: string): string {
  return title
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

export function slugify(title: string, maxLength = 70): string {
  const slug = title
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  if (slug.length <= maxLength) return slug;
  const cut = slug.slice(0, maxLength);
  return cut.slice(0, cut.lastIndexOf("-") > 0 ? cut.lastIndexOf("-") : maxLength);
}

/** Higher is better: published in a journal/conference > other published > preprint. */
export function rank(work: OpenAlexWork): number {
  const sourceType = work.primary_location?.source?.type ?? "";
  const isRepository = sourceType === "repository";
  let score = work.type === "preprint" || isRepository ? 0 : 2;
  if (["journal", "conference", "book series"].includes(sourceType)) score += 1;
  return score;
}

function cleanTitle(work: OpenAlexWork): string {
  return (work.display_name ?? "")
    .replace(/<[^>]+>/g, "")
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&")
    .trim();
}

export function toPublication(work: OpenAlexWork): Publication {
  const title = cleanTitle(work);
  const doi = cleanDoi(work.doi);
  const date = work.publication_date ?? "";
  return {
    id: slugify(title),
    openalexId: work.id.replace("https://openalex.org/", ""),
    doi,
    title,
    authors: (work.authorships ?? [])
      .map((a) => (a.author.display_name ?? "").trim())
      .filter((name) => name !== ""),
    date,
    year: Number(date.slice(0, 4)),
    type: work.type,
    venue: work.primary_location?.source?.display_name ?? "",
    venueType: work.primary_location?.source?.type ?? "",
    url: doi ? `https://doi.org/${doi}` : (work.primary_location?.landing_page_url ?? work.id),
    pdfUrl: work.primary_location?.pdf_url ?? null,
    preprintUrl: null,
  };
}

/**
 * Drops repository DOIs and excluded works, then collapses preprint and
 * published versions of the same paper into one, keeping the best-ranked.
 * `exclude` may hold OpenAlex ids (W123...), DOIs or exact titles.
 */
export function selectWorks(
  works: OpenAlexWork[],
  exclude: readonly string[] = [],
): { publications: Publication[]; excluded: Exclusion[] } {
  const excludeSet = new Set(exclude.map((e) => e.toLowerCase()));
  const excluded: Exclusion[] = [];
  const byTitle = new Map<string, { work: OpenAlexWork; preprint?: OpenAlexWork }>();

  for (const work of works) {
    const title = cleanTitle(work);
    const doi = cleanDoi(work.doi);
    const openalexId = work.id.replace("https://openalex.org/", "");
    const skip = (reason: string): void => {
      excluded.push({ openalexId, title, reason });
    };

    if (title === "") {
      skip("No title");
      continue;
    }
    if (!(OPENALEX_TYPES as readonly string[]).includes(work.type)) {
      skip(`Type ${work.type}`);
      continue;
    }
    if (
      excludeSet.has(openalexId.toLowerCase()) ||
      (doi !== null && excludeSet.has(doi)) ||
      excludeSet.has(title.toLowerCase())
    ) {
      skip("Listed in publications-exclude.yaml");
      continue;
    }
    const prefix = EXCLUDED_DOI_PREFIXES.find((p) => doi?.startsWith(p));
    if (prefix !== undefined) {
      skip(`Data repository DOI (${prefix})`);
      continue;
    }

    const key = titleKey(title);
    const kept = byTitle.get(key);
    if (kept === undefined) {
      byTitle.set(key, { work });
    } else if (rank(work) > rank(kept.work)) {
      excluded.push({
        openalexId: kept.work.id.replace("https://openalex.org/", ""),
        title,
        reason: `Duplicate of ${openalexId}`,
      });
      byTitle.set(key, { work, preprint: kept.work });
    } else {
      skip(`Duplicate of ${kept.work.id.replace("https://openalex.org/", "")}`);
    }
  }

  const publications = [...byTitle.values()]
    .map(({ work, preprint }) => {
      const pub = toPublication(work);
      if (preprint) pub.preprintUrl = toPublication(preprint).url;
      return pub;
    })
    .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));

  return { publications, excluded };
}
