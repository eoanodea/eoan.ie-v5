import assert from "node:assert/strict";
import { test } from "node:test";
import { parseContact, toSlackPayload } from "./contact.ts";

const form = (fields: Record<string, string>): FormData => {
  const f = new FormData();
  for (const [k, v] of Object.entries(fields)) f.set(k, v);
  return f;
};

const valid = {
  name: "Ada",
  email: "ada@example.org",
  topic: "Talk or workshop",
  message: "Hello",
};

void test("accepts a valid message", () => {
  const r = parseContact(form(valid));
  assert.ok(r.ok);
  assert.equal(r.value.topic, "Talk or workshop");
});

void test("flags a filled honeypot as spam", () => {
  assert.deepEqual(parseContact(form({ ...valid, website: "x" })), {
    ok: false,
    reason: "spam",
  });
});

void test("rejects a bad email and an empty message", () => {
  assert.equal(parseContact(form({ ...valid, email: "nope" })).ok, false);
  assert.equal(parseContact(form({ ...valid, message: "  " })).ok, false);
});

void test("falls back to 'Something else' for an unknown topic", () => {
  const r = parseContact(form({ ...valid, topic: "<script>" }));
  assert.ok(r.ok);
  assert.equal(r.value.topic, "Something else");
});

void test("escapes Slack control characters", () => {
  const r = parseContact(form({ ...valid, message: "<!channel> & co" }));
  assert.ok(r.ok);
  assert.match(toSlackPayload(r.value).text, /&lt;!channel&gt; &amp; co/);
});
