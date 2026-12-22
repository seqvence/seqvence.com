// The same form is served by Hugo locally and on Netlify.
export async function signupEmail(request: Request): Promise<string | Response> {
  if (request.headers.get("Content-Type")?.split(";")[0] !== "application/x-www-form-urlencoded") {
    return new Response("Expected an HTML form", { status: 415 });
  }
  if (Number(request.headers.get("Content-Length")) > 4096) {
    return new Response("Form too large", { status: 413 });
  }
  const body = await request.arrayBuffer();
  if (body.byteLength > 4096) return new Response("Form too large", { status: 413 });
  const fields = new URLSearchParams(new TextDecoder().decode(body));
  const email = fields.get("email")?.trim() || "";
  if (fields.get("form-name") !== "argus-waitlist" || fields.get("company-url")
    || email.length > 254 || !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email)) {
    return new Response("Check your email address and try again.", { status: 400 });
  }
  return email;
}
