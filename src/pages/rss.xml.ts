import type { APIRoute } from "astro";
import { profile } from "~/data/profile";
import { getRecentWork } from "~/lib/content";

const escape = (s: string): string => s.replace(/[<>&'"]/g, (c) => `&#${String(c.charCodeAt(0))};`);

/** Papers, preprints, talks and projects, newest first: the same list as the homepage. */
export const GET: APIRoute = async ({ site }) => {
  const base = site ?? new URL("https://eoan.ie");
  const today = new Date().toISOString().slice(0, 10);
  // Upcoming talks wait until they have happened.
  const items = (await getRecentWork(50)).filter((item) => item.date <= today);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${escape(profile.name)}</title>
<link>${base.href}</link>
<atom:link href="${new URL("/rss.xml", base).href}" rel="self" type="application/rss+xml"/>
<description>New papers, talks and projects on software sustainability.</description>
<language>en</language>
${items
  .map((item) => {
    const url = new URL(item.href, base).href;
    return `<item>
<title>${escape(`${item.kind}: ${item.title}`)}</title>
<link>${url}</link>
<guid isPermaLink="true">${url}</guid>
<pubDate>${new Date(item.date).toUTCString()}</pubDate>
<description>${escape(item.meta)}</description>
</item>`;
  })
  .join("\n")}
</channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
};
