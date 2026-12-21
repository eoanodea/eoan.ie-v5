import type { APIRoute, GetStaticPaths } from "astro";
import { profile } from "~/data/profile";
import { getTalks } from "~/lib/content";
import { renderCover } from "~/lib/talk-cover-render";

export const getStaticPaths = (async () =>
  (await getTalks()).map((talk) => ({
    params: { id: talk.id },
    props: {
      cover: {
        id: talk.id,
        title: talk.data.title,
        event: talk.data.event,
        city: talk.data.city,
        date: talk.data.date,
        kind: talk.data.kind,
        themes: talk.data.themes.map((t) => t.id),
      },
    },
  }))) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const { cover } = props as Awaited<ReturnType<typeof getStaticPaths>>[number]["props"];
  const png = await renderCover(cover, profile.name);
  return new Response(png, { headers: { "Content-Type": "image/png" } });
};
