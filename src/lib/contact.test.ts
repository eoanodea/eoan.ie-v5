import assert from "node:assert/strict";
import { test } from "node:test";
import { parseContact, toSlackPayload, verifyTurnstile } from "./contact.ts";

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

const fakeFetch =
  (reply: unknown, status = 200, seen?: FormData[]): typeof fetch =>
  (_url, init) => {
    if (seen && init?.body instanceof FormData) seen.push(init.body);
    return Promise.resolve(new Response(JSON.stringify(reply), { status }));
  };

void test("verifyTurnstile passes when Cloudflare says success", async () => {
  const seen: FormData[] = [];
  assert.equal(
    await verifyTurnstile("tok", "sec", "1.2.3.4", fakeFetch({ success: true }, 200, seen)),
    true,
  );
  const [sent] = seen;
  assert.ok(sent);
  assert.equal(sent.get("response"), "tok");
  assert.equal(sent.get("remoteip"), "1.2.3.4");
});

void test("verifyTurnstile fails on success:false, HTTP errors, empty token and network errors", async () => {
  assert.equal(await verifyTurnstile("tok", "sec", null, fakeFetch({ success: false })), false);
  assert.equal(await verifyTurnstile("tok", "sec", null, fakeFetch({ success: true }, 500)), false);
  assert.equal(await verifyTurnstile("", "sec", null, fakeFetch({ success: true })), false);
  const boom: typeof fetch = () => Promise.reject(new Error("offline"));
  assert.equal(await verifyTurnstile("tok", "sec", null, boom), false);
});
