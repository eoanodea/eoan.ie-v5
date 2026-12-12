/**
 * Fetches works for the site owner's ORCID from OpenAlex and writes
 * src/data/publications.json. Never edit that file by hand: add an overlay in
 * src/content/publications/ or an entry in src/data/publications-exclude.yaml.
 *
 *   npm run crawl                      # live
 *   npm run crawl -- --input <file>    # from a saved OpenAlex response (offline)
 *
 * Env: OPENALEX_API_KEY (optional, own budget instead of the shared anonymous one).
 */
import { readFile, writeFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import { parse } from "yaml";
import { profile } from "../src/data/profile.ts";
import { OPENALEX_TYPES, selectWorks, type OpenAlexWork } from "../src/lib/openalex.ts";

const OUTPUT = new URL("../src/data/publications.json", import.meta.url);
const EXCLUDE = new URL("../src/data/publications-exclude.yaml", import.meta.url);
const SELECT = "id,doi,display_name,type,publication_date,primary_location,authorships";

interface Page {
  results: OpenAlexWork[];
  meta?: { next_cursor?: string | null };
}

async function request(url: URL, attempt = 1): Promise<Page> {
  const res = await fetch(url, { headers: { "User-Agent": "eoan.ie publication crawler" } });
  if ((res.status === 429 || res.status >= 500) && attempt < 3) {
    await new Promise((r) => setTimeout(r, 2000 * attempt));
    return request(url, attempt + 1);
  }
  if (!res.ok) throw new Error(`OpenAlex returned HTTP ${String(res.status)}: ${await res.text()}`);
  return (await res.json()) as Page;
}

async function fetchWorks(orcid: string): Promise<OpenAlexWork[]> {
  const works: OpenAlexWork[] = [];
  let cursor: string | null | undefined = "*";
  while (cursor) {
    const url = new URL("https://api.openalex.org/works");
    url.searchParams.set("filter", `author.orcid:${orcid},type:${OPENALEX_TYPES.join("|")}`);
    url.searchParams.set("per-page", "200");
    url.searchParams.set("select", SELECT);
    url.searchParams.set("cursor", cursor);
    const key = process.env["OPENALEX_API_KEY"];
    if (key) url.searchParams.set("api_key", key);
    const page = await request(url);
    works.push(...page.results);
    cursor = page.results.length > 0 ? page.meta?.next_cursor : null;
  }
  return works;
}

async function main(): Promise<void> {
  const { values } = parseArgs({ options: { input: { type: "string" } } });
  const works = values.input
    ? (JSON.parse(await readFile(values.input, "utf8")) as Page).results
    : await fetchWorks(profile.orcid);

  const exclude = (parse(await readFile(EXCLUDE, "utf8")) as string[] | null) ?? [];
  const { publications, excluded } = selectWorks(works, exclude);

  const next = `${JSON.stringify(publications, null, 2)}\n`;
  const prev = await readFile(OUTPUT, "utf8").catch(() => "");
  if (next !== prev) await writeFile(OUTPUT, next);

  console.info(`${String(works.length)} works fetched, ${String(publications.length)} kept.`);
  for (const e of excluded) console.info(`  excluded ${e.openalexId}: ${e.reason} (${e.title})`);
  console.info(next === prev ? "No changes." : "publications.json updated.");
}

await main();
