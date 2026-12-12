import type { APIRoute } from "astro";
import { toBibtex } from "~/lib/bibtex";
import { getPublications } from "~/lib/content";

export const GET: APIRoute = async () => {
  const pubs = await getPublications();
  const body = pubs.map((p) => toBibtex(p.data)).join("\n\n");
  return new Response(`${body}\n`, {
    headers: { "Content-Type": "application/x-bibtex; charset=utf-8" },
  });
};
