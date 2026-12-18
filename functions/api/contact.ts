/**
 * Cloudflare Pages Function: POST /api/contact.
 * Checks the Cloudflare Turnstile token, then forwards the contact form to Slack. Set
 * SLACK_WEBHOOK_URL and TURNSTILE_SECRET_KEY in the Pages project's environment variables
 * (Settings > Variables and Secrets) as secrets.
 * Without JavaScript the browser follows the redirect back to /contact/ with a status flag.
 */
import { parseContact, toSlackPayload, verifyTurnstile } from "../../src/lib/contact.ts";

interface Env {
  SLACK_WEBHOOK_URL?: string;
  TURNSTILE_SECRET_KEY?: string;
}

const back = (request: Request, status: "sent" | "error"): Response =>
  Response.redirect(new URL(`/contact/?${status}=1#form`, request.url).toString(), 303);

export async function onRequestPost({
  request,
  env,
}: {
  request: Request;
  env: Env;
}): Promise<Response> {
  const form = await request.formData();
  const parsed = parseContact(form);
  // Bots get the same answer as people, so the honeypot isn't revealed.
  if (!parsed.ok) return back(request, parsed.reason === "spam" ? "sent" : "error");
  // Fail closed: a missing secret breaks the form visibly instead of letting spam through.
  if (env.TURNSTILE_SECRET_KEY === undefined || env.TURNSTILE_SECRET_KEY === "") {
    console.error("TURNSTILE_SECRET_KEY is not set");
    return back(request, "error");
  }
  const token = form.get("cf-turnstile-response");
  const human = await verifyTurnstile(
    typeof token === "string" ? token : "",
    env.TURNSTILE_SECRET_KEY,
    request.headers.get("CF-Connecting-IP"),
  );
  if (!human) return back(request, "error");
  if (env.SLACK_WEBHOOK_URL === undefined || env.SLACK_WEBHOOK_URL === "") {
    console.error("SLACK_WEBHOOK_URL is not set");
    return back(request, "error");
  }
  const res = await fetch(env.SLACK_WEBHOOK_URL, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(toSlackPayload(parsed.value)),
  });
  if (!res.ok) console.error(`Slack webhook answered ${String(res.status)}`);
  return back(request, res.ok ? "sent" : "error");
}
