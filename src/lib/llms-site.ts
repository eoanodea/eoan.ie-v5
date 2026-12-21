import { getCollection } from "astro:content";
import { profile } from "~/data/profile";
import { TOPICS } from "~/lib/contact";
import {
  formatPartialDate,
  formatPeriod,
  getProjects,
  getPublications,
  getTalks,
  getThemes,
  isPreprint,
  STATUS_LABELS,
} from "~/lib/content";
import type { LlmsDocument, LlmsSite } from "~/lib/llms";
import { chartsToMarkdown } from "~/lib/charts";
import { charts } from "~/data/charts";

const PROFILE_LABELS: Record<keyof typeof profile.links, string> = {
  linkedin: "LinkedIn",
  scholar: "Google Scholar",
  orcid: "ORCID",
  dblp: "dblp",
  github: "GitHub",
  university: "University of Groningen research profile",
};

const LINK_LABELS: Record<string, string> = { repo: "Code", site: "Site", dataset: "Data" };

/** Everything llms.txt and llms-full.txt say, gathered from the same content the pages use. */
export async function getLlmsContent(site: URL): Promise<{ site: LlmsSite; docs: LlmsDocument[] }> {
  const url = (path: string): string => new URL(path, site).href;
  const [themes, projects, pubs, talks, courses, roles] = await Promise.all([
    getThemes(),
    getProjects(),
    getPublications(),
    getTalks(),
    getCollection("courses"),
    getCollection("roles"),
  ]);
  const themeTitle = new Map(themes.map((t) => [t.id, t.data.title]));
  const themeList = (ids: { id: string }[]): string =>
    ids.map((t) => themeTitle.get(t.id) ?? t.id).join(", ");

  const industry = roles.filter((r) => r.data.kind === "industry");
  const service = roles.filter((r) => r.data.kind === "service" || r.data.kind === "award");
  const profileLinks = (Object.keys(PROFILE_LABELS) as (keyof typeof PROFILE_LABELS)[])
    .map((name) => [name, profile.links[name]] as const)
    .filter(([, href]) => href !== "");

  const llmsSite: LlmsSite = {
    name: profile.name,
    summary: `${profile.name} is a PhD researcher in software sustainability (University of Groningen and Università dell'Aquila), measuring the energy cost of microservice architectures, and founder of WebSpace. ${profile.tagline}`,
    about: [
      "This file lists every page on the site that is worth reading, generated at build time from the site's own content. Project pages hold plain-language explainers of each piece of research; publication pages hold the citation, abstract and BibTeX. A version with every project explainer in full is at " +
        `${url("/llms-full.txt")}.`,
      `Research themes: ${themes.map((t) => `${t.data.title} (${t.data.blurb.replace(/\.$/, "")})`).join("; ")}.`,
    ],
    sections: [
      {
        title: "Projects",
        links: projects.map((p) => ({
          title: p.data.title,
          url: url(`/projects/${p.id}/`),
          note: `${p.data.summary} (${STATUS_LABELS[p.data.status]}, ${formatPartialDate(p.data.date)})`,
        })),
      },
      {
        title: "Publications",
        links: [
          ...pubs.map((p) => ({
            title: p.data.title,
            url: url(`/publications/${p.id}/`),
            note: `${p.data.authors.join(", ")}. ${p.data.venue}, ${String(p.data.year)}${isPreprint(p) ? " (preprint)" : ""}.${p.data.doi === null ? "" : ` DOI ${p.data.doi}.`}${p.note?.data.tldr === undefined ? "" : ` ${p.note.data.tldr}`}`,
          })),
          { title: "All publications as BibTeX", url: url("/publications.bib") },
        ],
      },
      {
        title: "Talks",
        links: talks.map((t) => ({
          title: t.data.title,
          url: url(`/talks/${t.id}/`),
          note: `${t.data.event}, ${t.data.city}, ${t.data.date.toISOString().slice(0, 10)}`,
        })),
      },
      {
        title: "Teaching",
        links: [
          { title: "Teaching overview", url: url("/teaching/") },
          ...courses
            .sort((a, b) => b.data.start.localeCompare(a.data.start))
            .map((c) => ({
              title: `${c.data.title} (${c.data.organisation})`,
              url: c.data.url ?? url("/teaching/"),
              note: `${c.data.role}, ${c.data.level}, ${formatPeriod(c.data.start, c.data.end)}${c.data.topics === undefined ? "" : `. ${c.data.topics}`}`,
            })),
        ],
      },
      {
        title: "Industry and service",
        links: [...industry, ...service].map((r) => ({
          title: `${r.data.title}, ${r.data.organisation}`,
          url: r.data.url ?? url("/about/"),
          note: [r.data.summary, r.data.services.join(", ")].filter(Boolean).join(" "),
        })),
      },
      {
        title: "About and contact",
        links: [
          {
            title: "About and CV",
            url: url("/about/"),
            note: "Experience, education and places lived",
          },
          {
            title: "Contact",
            url: url("/contact/"),
            note: `Contact form. Topics: ${TOPICS.join(", ")}`,
          },
          ...profileLinks.map(([name, href]) => ({
            title: PROFILE_LABELS[name],
            url: href,
          })),
        ],
      },
    ],
  };

  const docs: LlmsDocument[] = projects
    .filter((p) => (p.body ?? "").trim() !== "")
    .map((p) => ({
      title: p.data.title,
      url: url(`/projects/${p.id}/`),
      meta: [
        `Status: ${STATUS_LABELS[p.data.status]}, ${formatPartialDate(p.data.date)}`,
        ...(p.data.role === undefined ? [] : [`Role: ${p.data.role}`]),
        ...(p.data.themes.length === 0 ? [] : [`Themes: ${themeList(p.data.themes)}`]),
        ...p.data.publications.map((d) => `Paper: https://doi.org/${d}`),
        ...Object.entries(p.data.links).flatMap(([k, v]) =>
          v === undefined ? [] : [`${LINK_LABELS[k] ?? k}: ${v}`],
        ),
        `Summary: ${p.data.summary}`,
      ],
      body: [
        chartsToMarkdown(p.body ?? "", charts),
        p.data.faq.length === 0
          ? ""
          : `## FAQ\n\n${p.data.faq.map((f) => `**${f.q}** ${f.a}`).join("\n\n")}`,
      ].join("\n\n"),
    }));

  return { site: llmsSite, docs };
}
