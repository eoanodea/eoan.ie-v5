/** Contact form handling shared by the Cloudflare Pages Function (functions/api/contact.ts). */

export const TOPICS = [
  "Research collaboration",
  "Talk or workshop",
  "Industry work",
  "Something else",
] as const;
export type Topic = (typeof TOPICS)[number];

export interface ContactMessage {
  name: string;
  email: string;
  topic: Topic;
  message: string;
}

export type ParseResult =
  { ok: true; value: ContactMessage } | { ok: false; reason: "spam" | "invalid" };

const field = (form: FormData, key: string): string => {
  const v = form.get(key);
  return typeof v === "string" ? v.trim() : "";
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Validates a submitted form. The hidden `website` field is a honeypot: humans leave it empty. */
export function parseContact(form: FormData): ParseResult {
  if (field(form, "website") !== "") return { ok: false, reason: "spam" };
  const name = field(form, "name");
  const email = field(form, "email");
  const topicRaw = field(form, "topic");
  const message = field(form, "message");
  const topic = TOPICS.find((t) => t === topicRaw) ?? "Something else";
  if (name === "" || name.length > 200) return { ok: false, reason: "invalid" };
  if (!EMAIL.test(email) || email.length > 320) return { ok: false, reason: "invalid" };
  if (message === "" || message.length > 5000) return { ok: false, reason: "invalid" };
  return { ok: true, value: { name, email, topic, message } };
}

/** Slack treats &, < and > as control characters in message text. */
const escapeSlack = (s: string): string =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

/** Body for a Slack incoming webhook. */
export function toSlackPayload(m: ContactMessage): { text: string } {
  return {
    text: [
      `*New message from eoan.ie* (${escapeSlack(m.topic)})`,
      `*From:* ${escapeSlack(m.name)} (${escapeSlack(m.email)})`,
      "",
      escapeSlack(m.message),
    ].join("\n"),
  };
}

const SITEVERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

/**
 * Checks a Cloudflare Turnstile token server-side. Tokens are single-use and expire after
 * 5 minutes. Any network or parse failure counts as not verified.
 */
export async function verifyTurnstile(
  token: string,
  secret: string,
  ip: string | null,
  fetchFn: typeof fetch = fetch,
): Promise<boolean> {
  if (token === "" || token.length > 2048) return false;
  const body = new FormData();
  body.set("secret", secret);
  body.set("response", token);
  if (ip !== null) body.set("remoteip", ip);
  try {
    const res = await fetchFn(SITEVERIFY, { method: "POST", body });
    if (!res.ok) return false;
    const data = (await res.json()) as { success?: unknown };
    return data.success === true;
  } catch {
    return false;
  }
}
