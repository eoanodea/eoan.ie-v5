import assert from "node:assert/strict";
import { test } from "node:test";
import { selectWorks, slugify, type OpenAlexWork } from "./openalex.ts";

const work = (id: string, type: string, sourceType: string, doi: string): OpenAlexWork => ({
  id: `https://openalex.org/${id}`,
  doi: `https://doi.org/${doi}`,
  display_name: "Green Things: A Study",
  type,
  publication_date: "2026-01-01",
  primary_location: { source: { display_name: "Venue", type: sourceType } },
  authorships: [{ author: { display_name: "Eoan O'Dea" } }],
});

void test("keeps the published version and links the preprint", () => {
  const { publications, excluded } = selectWorks([
    work("W1", "preprint", "repository", "10.48550/arxiv.1"),
    work("W2", "conference-paper", "conference", "10.1109/x.2"),
  ]);
  assert.equal(publications.length, 1);
  const [pub] = publications;
  assert.ok(pub);
  assert.equal(pub.openalexId, "W2");
  assert.equal(pub.preprintUrl, "https://doi.org/10.48550/arxiv.1");
  assert.equal(excluded.at(0)?.openalexId, "W1");
});

void test("drops data repository DOIs and excluded ids", () => {
  const { publications } = selectWorks(
    [
      work("W3", "article", "journal", "10.5281/zenodo.1"),
      { ...work("W4", "article", "journal", "10.1/a"), display_name: "Other" },
    ],
    ["W4"],
  );
  assert.equal(publications.length, 0);
});

void test("slugify trims at a word boundary", () => {
  assert.equal(
    slugify("A Comparative Analysis of Monolith vs Microservices", 30),
    "a-comparative-analysis-of",
  );
});
