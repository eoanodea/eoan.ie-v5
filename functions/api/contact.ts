/**
 * Cloudflare Pages Function: POST /api/contact.
 * Forwards the contact form to Slack. Set SLACK_WEBHOOK_URL in the Pages project's
 * environment variables (Settings > Variables and Secrets) as a secret.
 * Without JavaScript the browser follows the redirect back to /contact/ with a status flag.
 */
import { parseContact, toSlackPayload } from "../../src/lib/contact.ts";

interface Env {
  SLACK_WEBHOOK_URL?: string;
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
  const parsed = parseContact(await request.formData());
  // Bots get the same answer as people, so the honeypot isn't revealed.
  if (!parsed.ok) return back(request, parsed.reason === "spam" ? "sent" : "error");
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
