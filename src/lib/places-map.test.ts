import assert from "node:assert/strict";
import { test } from "node:test";
import { MAP_HEIGHT, MAP_WIDTH } from "../data/europe-land.ts";
import { legPath, projectPlace } from "./places-map.ts";

void test("projectPlace matches the projection the base map was generated with", () => {
  // Reference values from d3-geo when the land path was generated.
  const groningen = projectPlace(53.22, 6.57);
  assert.ok(Math.abs(groningen.x - 390.4) < 0.2);
  assert.ok(Math.abs(groningen.y - 128.0) < 0.2);
});

void test("projectPlace maps the bounds onto the viewBox corners", () => {
  assert.deepEqual(projectPlace(57, -11), { x: 0, y: 0 });
  const se = projectPlace(41, 16);
  assert.equal(se.x, MAP_WIDTH);
  assert.ok(Math.abs(se.y - MAP_HEIGHT) < 1);
});

void test("legPath starts and ends at the given points", () => {
  const d = legPath({ x: 10, y: 20 }, { x: 110, y: 20 });
  assert.match(d, /^M10 20Q/);
  assert.match(d, / 110 20$/);
});
