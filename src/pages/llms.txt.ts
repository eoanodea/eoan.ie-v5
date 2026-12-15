import type { APIRoute } from "astro";
import { renderLlmsTxt } from "~/lib/llms";
import { getLlmsContent } from "~/lib/llms-site";

/** https://llmstxt.org: a Markdown map of the site for language models. */
export const GET: APIRoute = async ({ site }) => {
  if (site === undefined) throw new Error("Set `site` in astro.config to build llms.txt");
  const { site: content } = await getLlmsContent(site);
  return new Response(renderLlmsTxt(content), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
