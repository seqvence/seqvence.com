// Local counterpart to Netlify Forms. Hugo publishes neither this code nor the database.
import { Database } from "bun:sqlite";
import { mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

process.umask(0o077);
const folder = process.env.PREVIEW_DATA_DIR || join(homedir(), ".local", "share", "seqvence-preview");
mkdirSync(folder, { recursive: true, mode: 0o700 });
const database = new Database(join(folder, "waitlist.sqlite"));
database.run(`CREATE TABLE IF NOT EXISTS waitlist (
  email TEXT PRIMARY KEY COLLATE NOCASE,
  joined_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
)`);
const save = database.prepare("INSERT INTO waitlist(email) VALUES (?) ON CONFLICT(email) DO NOTHING");
const origins = new Set(["http://127.0.0.1:1313", "http://localhost:1313"]);

Bun.serve({
  hostname: process.env.PREVIEW_BIND || "127.0.0.1",
  port: 1314,
  maxRequestBodySize: 4096,
  async fetch(request) {
    if (new URL(request.url).pathname !== "/waitlist" || request.method !== "POST") {
      return new Response("Not found", { status: 404 });
    }
    const origin = request.headers.get("Origin");
    if (!origin || !origins.has(origin)) return new Response("Invalid preview origin", { status: 403 });
    if (request.headers.get("Content-Type")?.split(";")[0] !== "application/x-www-form-urlencoded") {
      return new Response("Expected an HTML form", { status: 415 });
    }
    const fields = new URLSearchParams(await request.text());
    const email = fields.get("email")?.trim() || "";
    if (fields.get("form-name") !== "argus-waitlist" || fields.get("company-url")
      || email.length > 254 || !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email)) {
      return new Response("Check your email address and try again.", { status: 400 });
    }
    save.run(email);
    return Response.redirect(origin + "/thanks/", 303);
  },
  error() {
    return new Response("The preview could not save this signup. Please try again.", { status: 503 });
  },
});
console.log("Local waitlist receiver listening on port 1314.");
