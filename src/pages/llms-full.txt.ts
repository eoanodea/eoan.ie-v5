import type { APIRoute } from "astro";
import { renderLlmsFull } from "~/lib/llms";
import { getLlmsContent } from "~/lib/llms-site";

/** llms.txt plus every project explainer in full. */
export const GET: APIRoute = async ({ site }) => {
  if (site === undefined) throw new Error("Set `site` in astro.config to build llms-full.txt");
  const { site: content, docs } = await getLlmsContent(site);
  return new Response(renderLlmsFull(content, docs), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
