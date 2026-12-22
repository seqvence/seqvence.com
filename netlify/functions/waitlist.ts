import { getDeployStore, getStore } from "@netlify/blobs";
import { createHash } from "node:crypto";
import { signupEmail } from "../../scripts/waitlist.ts";

export const config = {
  rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ["ip"] },
};

export default async function waitlist(request: Request, context: { deploy: { context: string } }) {
  if (request.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: { Allow: "POST" } });
  }
  const origin = request.headers.get("Origin");
  if (origin && origin !== new URL(request.url).origin) {
    return new Response("Invalid origin", { status: 403 });
  }
  const email = await signupEmail(request);
  if (email instanceof Response) return email;

  try {
    // Keep the live list across releases and isolate each preview's test entries.
    const store = context.deploy.context === "production"
      ? getStore("argus-waitlist")
      : getDeployStore("argus-waitlist");
    const key = createHash("sha256").update(email.toLowerCase()).digest("hex");
    await store.setJSON(key, { email, joinedAt: new Date().toISOString() }, { onlyIfNew: true });
  } catch {
    return new Response("We couldn't save your email. Please try again later.", { status: 503 });
  }
  return new Response(null, { status: 303, headers: { Location: "/thanks/", "Cache-Control": "no-store" } });
}
