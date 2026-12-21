/**
 * Chart specs for the project pages. Every chart is drawn from numbers typed in by hand from a
 * paper's table or its replication data (see `source` on each), never traced off a picture.
 * Pure data and helpers, so the same numbers feed the page, the data table and llms-full.txt.
 */

/** Mark styles. "ours" is the site accent; "base" is the ink baseline; "alt" is the amber. */
export type ChartStyle = "ours" | "base" | "alt" | "ref";

interface ChartBase {
  /** One sentence that says what the chart shows, for screen readers. */
  summary: string;
  /** Where the numbers come from, shown under the chart and in the data table. */
  source: string;
}

export interface BarsChart extends ChartBase {
  kind: "bars";
  /** Axis maximum, e.g. 100 for percentages or the number of studies. */
  max: number;
  /** Header of the value column in the data table. */
  valueLabel: string;
  groups: {
    title?: string;
    bars: { label: string; value: number; display: string }[];
    note?: string;
  }[];
}

export interface DotsChart extends ChartBase {
  kind: "dots";
  max: number;
  /** Axis title under the scale, e.g. "Score (0–100)". */
  axis: string;
  /** Data-table headers for the row label and, if rows are grouped, the group. */
  rowLabel: string;
  groupLabel?: string;
  ticks: number[];
  series: { id: string; label: string; style: ChartStyle }[];
  /** Legend entries; several series can share one (e.g. four model variants). */
  legend: { label: string; style: ChartStyle }[];
  /** Draw a thin line from each row's lowest to highest value. */
  range?: boolean;
  rows: { group?: string; label: string; values: Record<string, number>; note?: string }[];
  /** Decimal places shown in the data table. */
  digits: number;
}

export interface LinesChart extends ChartBase {
  kind: "lines";
  xLabel: string;
  yLabel: string;
  yMax: number;
  /** Unit after each value in hover labels, e.g. "J". */
  unit: string;
  yTicks: number[];
  xTicks: number[];
  /** x values shared by every series. */
  x: number[];
  series: { label: string; style: ChartStyle; faint?: boolean; values: number[] }[];
  digits: number;
}

export type Chart = BarsChart | DotsChart | LinesChart;

export const pct = (value: number, max: number): number =>
  Math.max(0, Math.min(100, (value / max) * 100));

/** A simple table of the chart's numbers: header row, then body rows. */
export function chartTable(chart: Chart): { head: string[]; rows: string[][] } {
  switch (chart.kind) {
    case "bars": {
      const grouped = chart.groups.some((g) => g.title !== undefined);
      return {
        head: [...(grouped ? ["Group"] : []), "Item", chart.valueLabel],
        rows: chart.groups.flatMap((g) =>
          g.bars.map((b) => [...(grouped ? [g.title ?? ""] : []), b.label, b.display]),
        ),
      };
    }
    case "dots": {
      const grouped = chart.rows.some((r) => r.group !== undefined);
      return {
        head: [
          ...(grouped ? [chart.groupLabel ?? ""] : []),
          chart.rowLabel,
          ...chart.series.map((s) => s.label),
        ],
        rows: chart.rows.map((r) => [
          ...(grouped ? [r.group ?? ""] : []),
          r.label,
          ...chart.series.map((s) => {
            const v = r.values[s.id];
            return v === undefined ? "–" : v.toFixed(chart.digits);
          }),
        ]),
      };
    }
    case "lines":
      return {
        head: [chart.xLabel, ...chart.series.map((s) => s.label)],
        rows: chart.x.map((x, i) => [
          String(x),
          ...chart.series.map((s) => s.values[i]?.toFixed(chart.digits) ?? "–"),
        ]),
      };
  }
}

/** The chart as a Markdown table with its summary and source, for llms-full.txt. */
export function chartToMarkdown(chart: Chart): string {
  const { head, rows } = chartTable(chart);
  const cell = (s: string): string => s.replace(/\|/g, "\\|");
  const line = (cells: string[]): string => `| ${cells.map(cell).join(" | ")} |`;
  return [
    `[Chart: ${chart.summary}]`,
    "",
    line(head),
    line(head.map(() => "---")),
    ...rows.map(line),
    "",
    `Source: ${chart.source}`,
  ].join("\n");
}

/** Swaps each `<Chart id="…" />` tag in an MDX body for its Markdown table. */
export function chartsToMarkdown(body: string, charts: Record<string, Chart>): string {
  return body.replace(/<Chart\s+id="([^"]+)"\s*\/>/g, (tag, id: string) => {
    const chart = charts[id];
    return chart === undefined ? tag : chartToMarkdown(chart);
  });
}
