// Talk covers: a typographic card per talk (venue mark, talk type, title, place and date) with a
// small generated motif for the talk's research theme. Pure layout code, so it can be tested
// without a renderer; talk-cover-render.ts turns the result into a PNG.

export const COVER_WIDTH = 1200;
export const COVER_HEIGHT = 630;
/** CSS aspect-ratio for showing a cover uncropped. */
export const COVER_RATIO = "1200 / 630";

const colour = {
  ink: "#12352b",
  paper: "#f3f6f1",
  white: "#ffffff",
  highlight: "#bfe3cc",
  soft: "#b9cbc2",
  motif: "#1d4a3c",
  accent: "#2f9e6a",
};

export interface CoverTalk {
  id: string;
  title: string;
  event: string;
  city: string;
  date: Date;
  kind: "keynote" | "invited" | "conference" | "panel" | "workshop" | "guest-lecture";
  /** Theme ids; the first one picks the motif. */
  themes: string[];
}

const kindLabels: Record<CoverTalk["kind"], string> = {
  keynote: "Keynote",
  invited: "Invited talk",
  conference: "Conference talk",
  panel: "Panel",
  workshop: "Workshop",
  "guest-lecture": "Guest lecture",
};

/**
 * Splits an event name into the big mark and the line under it.
 * "ICSA 2025, Early Career Track" gives ICSA, '25 and "Conference talk · Early Career Track".
 * "SWEN Seminar, University of L'Aquila" gives SWEN, the talk's year and the rest of the name.
 */
export function venueMark(talk: Pick<CoverTalk, "event" | "date" | "kind">): {
  name: string;
  year: string;
  label: string;
} {
  const kind = kindLabels[talk.kind];
  const acronym = /^(\S+)\s+(\d{4})(?:,\s*(.+))?$/.exec(talk.event.trim());
  if (acronym?.[1] !== undefined && acronym[2] !== undefined) {
    const rest = acronym[3];
    return {
      name: acronym[1],
      year: `’${acronym[2].slice(2)}`,
      label: rest === undefined ? kind : `${kind} · ${rest}`,
    };
  }
  const [first = talk.event, ...others] = talk.event.trim().split(/[\s,]+/);
  const rest = talk.event
    .trim()
    .slice(first.length)
    .replace(/^[\s,]+/, "");
  return {
    name: first,
    year: `’${String(talk.date.getUTCFullYear()).slice(2)}`,
    label: others.length === 0 ? kind : `${kind} · ${rest}`,
  };
}

/** Font size for the venue mark: 150px, smaller for long names so it never runs into the motif. */
export function markSize(mark: string): number {
  const chars = mark.length;
  return chars <= 7 ? 150 : Math.max(80, Math.floor((150 * 7) / chars));
}

/** Splits "Main title: subtitle" at the first colon. */
export function splitTitle(title: string): { main: string; sub: string | undefined } {
  const at = title.indexOf(": ");
  return at === -1
    ? { main: title, sub: undefined }
    : { main: title.slice(0, at), sub: title.slice(at + 2) };
}

/** Title size that keeps long titles to about three lines. */
export function titleSize(main: string): number {
  return main.length > 70 ? 52 : main.length > 40 ? 60 : 66;
}

/** Small deterministic random generator, seeded by the talk id, so covers are stable between builds. */
export function seededRandom(seed: string): () => number {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h ^= h << 13;
    h ^= h >>> 17;
    h ^= h << 5;
    return ((h >>> 0) % 10000) / 10000;
  };
}

const n = (v: number): string => String(Math.round(v * 10) / 10);

/**
 * The background motif for a theme, as SVG elements in a size x size box.
 * measuring-energy: a power trace with the measured peak highlighted.
 * architecture-decisions: a solid block breaking up into separate services.
 * green-operations: service instances scaling under a grid-carbon curve.
 * energy-smells (and anything else): a dot grid with a few oversized, wasteful dots.
 */
export function motif(theme: string | undefined, seed: string, size: number): string {
  const r = seededRandom(seed);
  const fg = colour.motif;
  const hi = colour.accent;
  const out: string[] = [];
  if (theme === "measuring-energy") {
    const steps = 60;
    const base = size * 0.62;
    const peak = Math.floor(steps * (0.45 + r() * 0.2));
    const pts: [number, number][] = [];
    for (let i = 0; i <= steps; i++) {
      let y = base - r() * size * 0.12;
      const d = Math.abs(i - peak);
      if (d < 5) y -= size * (0.32 - d * 0.05) * (0.8 + r() * 0.4);
      pts.push([size * 0.06 + (i * size * 0.88) / steps, y]);
    }
    const x0 = pts[peak - 6]?.[0] ?? 0;
    const x1 = pts[peak + 6]?.[0] ?? size;
    out.push(
      `<rect x="${n(x0)}" y="${n(size * 0.14)}" width="${n(x1 - x0)}" height="${n(size * 0.62)}" fill="${hi}" opacity="0.45"/>`,
      `<line x1="${n(size * 0.06)}" y1="${n(size * 0.78)}" x2="${n(size * 0.94)}" y2="${n(size * 0.78)}" stroke="${fg}" stroke-width="2"/>`,
      `<polyline points="${pts.map(([x, y]) => `${n(x)},${n(y)}`).join(" ")}" fill="none" stroke="${fg}" stroke-width="${n(size / 90)}" stroke-linejoin="round"/>`,
    );
  } else if (theme === "architecture-decisions") {
    const grid = 6;
    const pad = size * 0.08;
    const cell = (size - pad * 2) / grid;
    for (let y = 0; y < grid; y++) {
      for (let x = 0; x < grid; x++) {
        const split = (x + y * 0.6) / grid > 0.55 + r() * 0.25;
        const gap = split ? cell * 0.18 : 0;
        const side = cell - gap + (split ? 0 : 0.5);
        const fill = split && r() < 0.25 ? hi : fg;
        out.push(
          `<rect x="${n(pad + x * cell + gap / 2)}" y="${n(pad + y * cell + gap / 2)}" width="${n(side)}" height="${n(side)}" rx="${split ? n(side * 0.12) : "0"}" fill="${fill}"/>`,
        );
      }
    }
  } else if (theme === "green-operations") {
    const cols = 14;
    const bar = (size * 0.84) / cols;
    const curve: string[] = [];
    for (let i = 0; i < cols; i++) {
      const carbon = 0.5 + 0.4 * Math.sin((i / cols) * Math.PI * 1.6 + r() * 0.4);
      const pods = Math.max(1, Math.round((1 - carbon) * 6 + r() * 1.2));
      const x = size * 0.08 + i * bar;
      for (let k = 0; k < pods; k++) {
        out.push(
          `<rect x="${n(x + bar * 0.12)}" y="${n(size * 0.86 - (k + 1) * bar * 0.9)}" width="${n(bar * 0.76)}" height="${n(bar * 0.72)}" rx="${n(bar * 0.12)}" fill="${fg}"/>`,
        );
      }
      curve.push(
        `${i === 0 ? "M" : "L"}${n(x + bar / 2)},${n(size * (0.12 + (1 - carbon) * 0.25))}`,
      );
    }
    out.push(
      `<path d="${curve.join(" ")}" fill="none" stroke="${hi}" stroke-width="${n(size / 70)}" stroke-linecap="round" stroke-linejoin="round"/>`,
    );
  } else {
    const grid = 9;
    const pad = size * 0.1;
    const step = (size - pad * 2) / (grid - 1);
    for (let y = 0; y < grid; y++) {
      for (let x = 0; x < grid; x++) {
        const waste = r() < 0.09;
        out.push(
          `<circle cx="${n(pad + x * step)}" cy="${n(pad + y * step)}" r="${n(step * (waste ? 0.34 : 0.14))}" fill="${waste ? hi : fg}"/>`,
        );
      }
    }
  }
  return out.join("");
}

/** A Satori element: plain objects, so no React or JSX is needed. */
export interface Node {
  type: string;
  props: { style?: Record<string, string | number>; children?: (Node | string)[] | Node | string };
}

const el = (
  type: string,
  style: Record<string, string | number>,
  children?: Node["props"]["children"],
): Node => ({ type, props: { style, ...(children === undefined ? {} : { children }) } });

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/**
 * The cover's text layer for Satori. Its background is transparent: the renderer paints the ink
 * background and the motif underneath it.
 */
export function coverLayout(talk: CoverTalk, author: string): Node {
  const mark = venueMark(talk);
  const { main, sub } = splitTitle(talk.title);
  // Margins on an inner box rather than padding on the root: Satori adds padding to the size.
  const page = el(
    "div",
    {
      display: "flex",
      flexDirection: "column",
      flexGrow: 1,
      margin: "68px 80px 56px",
      color: colour.paper,
      fontFamily: "Inter",
    },
    [
      el(
        "div",
        {
          display: "flex",
          fontFamily: "Space Grotesk",
          fontWeight: 700,
          fontSize: markSize(mark.name),
          letterSpacing: -0.04 * markSize(mark.name),
          lineHeight: 0.9,
        },
        [el("span", {}, mark.name), el("span", { color: colour.highlight }, mark.year)],
      ),
      el(
        "div",
        { display: "flex", marginTop: 14, fontSize: 24, fontWeight: 600, color: colour.highlight },
        mark.label,
      ),
      el(
        "div",
        { display: "flex", flexDirection: "column", flexGrow: 1, justifyContent: "center" },
        [
          el(
            "div",
            {
              fontFamily: "Space Grotesk",
              fontWeight: 700,
              fontSize: titleSize(main),
              lineHeight: 1.06,
              letterSpacing: -0.02 * titleSize(main),
              color: colour.white,
              maxWidth: 900,
              textWrap: "balance",
            },
            main,
          ),
          ...(sub === undefined
            ? []
            : [
                el(
                  "div",
                  {
                    marginTop: 16,
                    fontSize: 28,
                    color: colour.soft,
                    maxWidth: 960,
                    textWrap: "balance",
                  },
                  sub,
                ),
              ]),
        ],
      ),
      el(
        "div",
        { display: "flex", justifyContent: "space-between", fontSize: 22, color: colour.soft },
        [
          el("div", { display: "flex" }, [
            el("span", { fontWeight: 600, color: colour.white }, author),
            el("span", {}, `\u00a0· ${talk.city}`),
          ]),
          el("span", {}, dateFormat.format(talk.date)),
        ],
      ),
    ],
  );
  return el("div", { display: "flex", width: COVER_WIDTH, height: COVER_HEIGHT }, [page]);
}

/** Background SVG elements: ink fill plus the theme motif, bleeding off the top-right corner. */
export function coverBackground(talk: CoverTalk): string {
  const size = 420;
  return (
    `<rect width="${String(COVER_WIDTH)}" height="${String(COVER_HEIGHT)}" fill="${colour.ink}"/>` +
    `<g transform="translate(${String(COVER_WIDTH - size + 40)} -40)">${motif(talk.themes[0], talk.id, size)}</g>`
  );
}

export function coverAlt(talk: Pick<CoverTalk, "title" | "event" | "city">): string {
  return `Cover card: ${talk.title}, ${talk.event}, ${talk.city}`;
}
