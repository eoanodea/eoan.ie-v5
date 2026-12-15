import assert from "node:assert/strict";
import { test } from "node:test";
import {
  demoteHeadings,
  imagesToText,
  renderLlmsFull,
  renderLlmsTxt,
  type LlmsSite,
} from "./llms.ts";

const site: LlmsSite = {
  name: "Ada",
  summary: "Researcher\n  in things.",
  about: ["More context."],
  sections: [
    { title: "Projects", links: [{ title: "One", url: "https://x.ie/p/one/", note: "Short." }] },
    { title: "Empty", links: [] },
  ],
};

void test("renders the llms.txt structure", () => {
  assert.equal(
    renderLlmsTxt(site),
    "# Ada\n\n> Researcher in things.\n\nMore context.\n\n## Projects\n\n- [One](https://x.ie/p/one/): Short.\n",
  );
});

void test("demotes headings outside code fences only", () => {
  assert.equal(
    demoteHeadings("## A\ntext\n```\n# keep\n```\n#### B"),
    "#### A\ntext\n```\n# keep\n```\n###### B",
  );
});

void test("appends full documents under H2s", () => {
  const out = renderLlmsFull(site, [
    { title: "One", url: "https://x.ie/p/one/", meta: ["Status: Done"], body: "## In short\n\nHi" },
  ]);
  assert.ok(
    out.includes(
      "## One\n\n- Source: https://x.ie/p/one/\n- Status: Done\n\n#### In short\n\nHi\n",
    ),
  );
});

void test("replaces images with their alt text", () => {
  assert.equal(imagesToText("a ![Bar chart](../x.png) b ![](y.png)"), "a [Figure: Bar chart] b ");
});
