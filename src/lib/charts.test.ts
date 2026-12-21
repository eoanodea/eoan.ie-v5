import assert from "node:assert/strict";
import { test } from "node:test";
import { chartsToMarkdown, chartTable, pct, type Chart } from "./charts.ts";
import { charts } from "../data/charts.ts";

const bars: Chart = {
  kind: "bars",
  summary: "A beats B.",
  source: "Table 1.",
  max: 10,
  valueLabel: "Count",
  groups: [{ bars: [{ label: "A|1", value: 7, display: "7" }] }],
};

void test("pct clamps to 0–100", () => {
  assert.equal(pct(5, 10), 50);
  assert.equal(pct(20, 10), 100);
  assert.equal(pct(-1, 10), 0);
});

void test("chartsToMarkdown swaps chart tags for tables and leaves unknown ids alone", () => {
  const out = chartsToMarkdown('Before\n\n<Chart id="x" />\n\n<Chart id="nope" />', { x: bars });
  assert.match(out, /\[Chart: A beats B\.\]/);
  assert.match(out, /\| Item \| Count \|/);
  assert.match(out, /\| A\\\|1 \| 7 \|/);
  assert.match(out, /Source: Table 1\./);
  assert.match(out, /<Chart id="nope" \/>/);
});

void test("every chart's rows line up with its header", () => {
  for (const [id, chart] of Object.entries(charts)) {
    const { head, rows } = chartTable(chart);
    assert.ok(rows.length > 0, id);
    for (const r of rows) assert.equal(r.length, head.length, id);
    if (chart.kind === "lines") {
      for (const s of chart.series)
        assert.equal(s.values.length, chart.x.length, `${id} ${s.label}`);
    }
  }
});

void test("no chart value sits past its axis", () => {
  for (const [id, chart] of Object.entries(charts)) {
    const values =
      chart.kind === "bars"
        ? chart.groups.flatMap((g) => g.bars.map((b) => b.value))
        : chart.kind === "dots"
          ? chart.rows.flatMap((r) => Object.values(r.values))
          : chart.series.flatMap((s) => s.values);
    const max = chart.kind === "lines" ? chart.yMax : chart.max;
    assert.ok(Math.max(...values) <= max, id);
  }
});
