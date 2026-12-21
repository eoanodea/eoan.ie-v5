import assert from "node:assert/strict";
import { test } from "node:test";
import { coverLayout, markSize, motif, splitTitle, venueMark } from "./talk-cover.ts";

const date = new Date("2026-09-23");

void test("venue mark from an acronym and year, with the track after the talk type", () => {
  assert.deepEqual(
    venueMark({ event: "ICSA 2025, Early Career Track", date, kind: "conference" }),
    {
      name: "ICSA",
      year: "’25",
      label: "Conference talk · Early Career Track",
    },
  );
  assert.deepEqual(venueMark({ event: "ECSA 2025", date, kind: "conference" }), {
    name: "ECSA",
    year: "’25",
    label: "Conference talk",
  });
});

void test("venue mark without a year in the name uses the talk's year", () => {
  assert.deepEqual(
    venueMark({ event: "SWEN Seminar, University of L'Aquila", date, kind: "invited" }),
    { name: "SWEN", year: "’26", label: "Invited talk · Seminar, University of L'Aquila" },
  );
});

void test("long venue names get a smaller mark", () => {
  assert.equal(markSize("ICSA"), 150);
  assert.ok(markSize("Wissenschaftstag") < 80 + 1);
});

void test("titles split at the first colon", () => {
  assert.deepEqual(splitTitle("Green Autoscaler: A Machine Learning Approach"), {
    main: "Green Autoscaler",
    sub: "A Machine Learning Approach",
  });
  assert.deepEqual(splitTitle("No subtitle"), { main: "No subtitle", sub: undefined });
});

void test("motifs are stable per talk and differ between talks", () => {
  assert.equal(motif("energy-smells", "a", 420), motif("energy-smells", "a", 420));
  assert.notEqual(motif("energy-smells", "a", 420), motif("energy-smells", "b", 420));
  for (const theme of [
    "measuring-energy",
    "architecture-decisions",
    "green-operations",
    undefined,
  ]) {
    assert.match(motif(theme, "a", 420), /^<(rect|circle|line|polyline|path)/);
  }
});

void test("layout carries the title, place and date as text", () => {
  const text = JSON.stringify(
    coverLayout(
      {
        id: "x",
        title: "Main: Sub",
        event: "ECSA 2025",
        city: "Limassol",
        date: new Date("2025-09-17"),
        kind: "conference",
        themes: [],
      },
      "Eoan O'Dea",
    ),
  );
  for (const s of ["Main", "Sub", "Limassol", "17 September 2025", "Eoan O'Dea"]) {
    assert.ok(text.includes(s), s);
  }
});
