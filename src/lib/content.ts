import { getCollection, type CollectionEntry } from "astro:content";

export type Theme = CollectionEntry<"themes">;
export type Talk = CollectionEntry<"talks">;
export type Project = CollectionEntry<"projects">;
export type ProjectStatus = Project["data"]["status"];

export const STATUS_LABELS: Record<ProjectStatus, string> = {
  "in-progress": "In progress",
  "under-review": "Under review",
  "peer-reviewed": "Peer reviewed",
  done: "Done",
};

export interface PublicationView {
  id: string;
  data: CollectionEntry<"publications">["data"];
  note: CollectionEntry<"publicationNotes"> | undefined;
  themes: Theme[];
  projects: Project[];
  talks: Talk[];
}

/** A neighbouring entry, shown as a card at the bottom of a detail page. */
export interface PrevNextItem {
  href: string;
  title: string;
  meta: string;
}

export interface FeedItem {
  kind: "Paper" | "Preprint" | "Talk" | "Project";
  title: string;
  href: string;
  date: string;
  meta: string;
}

const published = <T extends { data: { draft: boolean } }>(entries: T[]): T[] =>
  import.meta.env.PROD ? entries.filter((e) => !e.data.draft) : entries;

export async function getThemes(): Promise<Theme[]> {
  return (await getCollection("themes")).sort((a, b) => a.data.order - b.data.order);
}

export async function getTalks(): Promise<Talk[]> {
  return published(await getCollection("talks")).sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime(),
  );
}

/** Decided at build time: the site needs a daily rebuild for this to stay true. */
export function isUpcoming(talk: Talk, now = new Date()): boolean {
  return talk.data.date.getTime() >= now.getTime();
}

/** Newest first, by each project's single listing date. */
export async function getProjects(): Promise<Project[]> {
  return published(await getCollection("projects")).sort(
    (a, b) => b.data.date.localeCompare(a.data.date) || a.data.title.localeCompare(b.data.title),
  );
}

/**
 * Crawled publications merged with their overlays, plus reverse links from
 * projects and talks. Throws if anything links to a DOI that doesn't exist,
 * so a typo fails the build instead of silently dropping a link.
 */
export async function getPublications(): Promise<PublicationView[]> {
  const [pubs, notes, themes, projects, talks] = await Promise.all([
    getCollection("publications"),
    getCollection("publicationNotes"),
    getThemes(),
    getProjects(),
    getTalks(),
  ]);

  const known = new Set(pubs.map((p) => p.data.doi).filter((d): d is string => d !== null));
  const check = (source: string, dois: string[]): void => {
    for (const d of dois) {
      if (!known.has(d.toLowerCase())) throw new Error(`${source} links to unknown DOI ${d}`);
    }
  };
  for (const n of notes) check(`publications/${n.id}`, [n.data.doi]);
  for (const p of projects) check(`projects/${p.id}`, p.data.publications);
  for (const t of talks) check(`talks/${t.id}`, t.data.publications);

  const links = (doi: string | null, list: string[]): boolean =>
    doi !== null && list.some((d) => d.toLowerCase() === doi);

  return pubs
    .map((pub) => {
      const doi = pub.data.doi;
      const note = notes.find((n) => n.data.doi.toLowerCase() === doi);
      const themeIds = new Set(note?.data.themes.map((t) => t.id) ?? []);
      return {
        id: pub.id,
        data: { ...pub.data, venue: note?.data.venue ?? pub.data.venue },
        note,
        themes: themes.filter((t) => themeIds.has(t.id)),
        projects: projects.filter((p) => links(doi, p.data.publications)),
        talks: talks.filter((t) => links(doi, t.data.publications)),
      };
    })
    .filter((p) => p.note?.data.hidden !== true)
    .sort((a, b) => b.data.date.localeCompare(a.data.date));
}

/** Not (yet) peer reviewed: arXiv, SSRN and other repositories. */
export function isPreprint(pub: PublicationView): boolean {
  return pub.data.type === "preprint" || pub.data.venueType === "repository";
}

/** The project that explains this paper in plain language, if one has been written. */
export function explainerFor(pub: PublicationView): Project | undefined {
  return pub.projects.find((p) => (p.body ?? "").trim() !== "");
}

export async function getRecentWork(limit = 6): Promise<FeedItem[]> {
  const [pubs, talks, projects] = await Promise.all([getPublications(), getTalks(), getProjects()]);
  const items: FeedItem[] = [
    ...pubs.map((p) => ({
      kind: isPreprint(p) ? ("Preprint" as const) : ("Paper" as const),
      title: p.data.title,
      href: `/publications/${p.id}/`,
      date: p.data.date,
      meta: explainerFor(p) ? `${p.data.venue}, with explainer` : p.data.venue,
    })),
    // A talk that presents a listed paper would duplicate it, so only standalone talks appear.
    ...talks
      .filter((t) => t.data.publications.length === 0)
      .map((t) => ({
        kind: "Talk" as const,
        title: t.data.title,
        href: `/talks/${t.id}/`,
        date: t.data.date.toISOString().slice(0, 10),
        meta: t.data.event,
      })),
    // A project with a paper is represented by that paper (marked "with explainer").
    ...projects
      .filter((p) => p.data.publications.length === 0)
      .map((p) => ({
        kind: "Project" as const,
        title: p.data.title,
        href: `/projects/${p.id}/`,
        date: p.data.date,
        meta: STATUS_LABELS[p.data.status],
      })),
  ];
  return items.sort((a, b) => b.date.localeCompare(a.date)).slice(0, limit);
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2024-09" -> "Sep 2024", "2024" -> "2024" */
export function formatPartialDate(value: string): string {
  const [year, month] = value.split("-");
  const name = month === undefined ? undefined : MONTHS[Number(month) - 1];
  return name === undefined ? (year ?? value) : `${name} ${year ?? ""}`;
}

export function formatPeriod(start: string, end?: string): string {
  const s = start.slice(0, 4);
  if (end === undefined) return `${s} – now`;
  const e = end.slice(0, 4);
  return s === e ? s : `${s} – ${e}`;
}
