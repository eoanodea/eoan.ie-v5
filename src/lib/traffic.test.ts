import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import {
  AGENT_FILTER,
  change,
  classifyAgent,
  countryName,
  isAiReferrer,
  lastTwoWeeks,
  renderReport,
  summariseAgents,
  summariseHumans,
  type Week,
} from "./traffic.ts";

void test("classifies agents, most specific first", () => {
  assert.deepEqual(classifyAgent("Mozilla/5.0 (compatible; OAI-SearchBot/1.0)"), {
    name: "OpenAI SearchBot",
    kind: "ai-search",
  });
  assert.equal(classifyAgent("Mozilla/5.0 ChatGPT-User/1.0")?.kind, "ai-assistant");
  assert.equal(classifyAgent("Mozilla/5.0 (compatible; ClaudeBot/1.0)")?.kind, "ai-training");
  assert.equal(classifyAgent("curl/8.5.0")?.kind, "other-bot");
  assert.equal(classifyAgent("Mozilla/5.0 (Macintosh) Safari/605.1.15"), null);
});

void test("the Cloudflare filter covers every named agent", () => {
  assert.ok(AGENT_FILTER.includes("ClaudeBot") && AGENT_FILTER.includes("claudebot"));
  assert.ok(AGENT_FILTER.includes("bot"));
});

void test("spots AI referrers, subdomains included", () => {
  assert.ok(isAiReferrer("www.perplexity.ai"));
  assert.ok(isAiReferrer("chatgpt.com"));
  assert.ok(!isAiReferrer("notchatgpt.com"));
});

void test("weeks run Monday to Monday in UTC", () => {
  const { current, previous } = lastTwoWeeks(new Date("2026-12-17T08:00:00Z")); // a Thursday
  assert.equal(current[0].toISOString(), "2026-12-07T00:00:00.000Z");
  assert.equal(current[1].toISOString(), "2026-12-14T00:00:00.000Z");
  assert.equal(previous[0].toISOString(), "2026-11-30T00:00:00.000Z");
  const monday = lastTwoWeeks(new Date("2026-12-14T07:00:00Z"));
  assert.equal(monday.current[1].toISOString(), "2026-12-14T00:00:00.000Z");
});

void test("formats week-on-week change", () => {
  assert.equal(change(0, 0), "");
  assert.equal(change(5, 0), " (new)");
  assert.equal(change(15, 10), " (+50% on last week)");
  assert.equal(change(5, 10), " (−50% on last week)");
});

void test("summarises a fixture week", async () => {
  const raw = JSON.parse(
    await readFile(new URL("../../scripts/fixtures/traffic-weeks.json", import.meta.url), "utf8"),
  ) as Record<"current" | "previous", Week>;
  const h = summariseHumans(raw.current.pageviews);
  assert.equal(h.visits, 57);
  assert.deepEqual(h.aiReferrals, [["chatgpt.com", 5]]);
  assert.ok(!h.referrers.some(([host]) => host === "eoan.ie"));

  const a = summariseAgents(raw.current.requests);
  assert.equal(a.byKind.get("ai-training"), 44);
  assert.equal(a.agents.find((s) => s.name.startsWith("Bytespider"))?.blocked, 25);
  assert.deepEqual(a.aiPages[0], ["/projects/green-autoscaler/", 14]);
  assert.deepEqual(a.discovery.get("/llms-full.txt"), [["ClaudeBot (Anthropic)", 2]]);

  const week = (w: Week): Week => ({ ...w, start: new Date(w.start), end: new Date(w.end) });
  const text = renderReport(week(raw.current), week(raw.previous));
  assert.ok(text.startsWith("*eoan.ie weekly report, 7 Dec to 13 Dec*"));
  assert.ok(text.includes("Visits: 57 (+43% on last week)"));
});

void test("names countries from ISO codes", () => {
  assert.equal(countryName("IE"), "Ireland");
  assert.equal(countryName(""), "Unknown");
  assert.equal(countryName("Ireland"), "Ireland");
});
