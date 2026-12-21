import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { Resvg } from "@resvg/resvg-js";
import satori from "satori";
import {
  COVER_HEIGHT,
  COVER_WIDTH,
  coverBackground,
  coverLayout,
  type CoverTalk,
} from "./talk-cover.ts";

// Satori reads WOFF but not WOFF2, so the covers use the .woff files that @fontsource ships.
const fontFile = (pkg: string, file: string): Promise<Buffer> =>
  readFile(join(process.cwd(), "node_modules", "@fontsource", pkg, "files", file));

let fonts: Promise<Parameters<typeof satori>[1]["fonts"]> | undefined;
const loadFonts = (): NonNullable<typeof fonts> =>
  (fonts ??= Promise.all([
    fontFile("space-grotesk", "space-grotesk-latin-700-normal.woff"),
    fontFile("inter", "inter-latin-400-normal.woff"),
    fontFile("inter", "inter-latin-600-normal.woff"),
  ]).then(([display, body, bodyBold]) => [
    { name: "Space Grotesk", data: display, weight: 700, style: "normal" },
    { name: "Inter", data: body, weight: 400, style: "normal" },
    { name: "Inter", data: bodyBold, weight: 600, style: "normal" },
  ]));

/** Renders a talk's cover as a 1200x630 PNG. */
export async function renderCover(
  talk: CoverTalk,
  author: string,
): Promise<Uint8Array<ArrayBuffer>> {
  // Satori draws the text; the background and motif go in underneath, before its first element.
  const text = await satori(coverLayout(talk, author) as Parameters<typeof satori>[0], {
    width: COVER_WIDTH,
    height: COVER_HEIGHT,
    fonts: await loadFonts(),
  });
  const svg = text.replace(/^(<svg[^>]*>)/, `$1${coverBackground(talk)}`);
  return new Uint8Array(
    new Resvg(svg, { fitTo: { mode: "width", value: COVER_WIDTH } }).render().asPng(),
  );
}
