import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { beforeEach, mock, test } from "node:test";

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      return nextResolve(new URL(`../../../${specifier.slice(2)}.ts`, import.meta.url).href, context);
    }
    return nextResolve(specifier === "next/server" ? "next/server.js" : specifier, context);
  },
});

const { POST } = await import("./route.ts");

const valid = { name: "Ana <b>", email: "ana@example.com", message: "<script>alert(1)</script>" };
let captchaSuccess = true;
let sentEmails: Array<Record<string, string>> = [];
let ipCounter = 0;

mock.method(console, "error", () => {});
mock.method(globalThis, "fetch", async (url: string | URL, init: RequestInit) => {
  if (String(url).includes("siteverify")) return Response.json({ success: captchaSuccess });
  sentEmails.push(JSON.parse(String(init.body)));
  return Response.json({ id: "email-id" });
});

const send = (body: unknown, ip = `10.0.0.${++ipCounter}`, headers = {}) =>
  POST(
    new Request("http://localhost/api/contact", {
      method: "POST",
      headers: { "x-forwarded-for": ip, ...headers },
      body: typeof body === "string" ? body : JSON.stringify(body),
    })
  );

beforeEach(() => {
  captchaSuccess = true;
  sentEmails = [];
  delete process.env.VERCEL_ENV;
  process.env.TURNSTILE_SECRET_KEY = "secret";
  process.env.RESEND_API_KEY = "re_test";
  process.env.CONTACT_EMAIL = "dono@example.com";
});

test("envio válido escapa o HTML e responde para o visitante", async () => {
  const response = await send({ ...valid, captchaToken: "token" });
  assert.equal(response.status, 200);
  assert.equal(sentEmails.length, 1);
  assert.equal(sentEmails[0].reply_to, valid.email);
  assert.match(sentEmails[0].html, /&lt;script&gt;/);
  assert.doesNotMatch(sentEmails[0].html, /<script>|Ana <b>/);
});

test("captcha ausente ou recusado bloqueia o envio", async () => {
  assert.equal((await send(valid)).status, 403);
  captchaSuccess = false;
  assert.equal((await send({ ...valid, captchaToken: "token" })).status, 403);
  assert.equal(sentEmails.length, 0);
});

test("emails do dono do site são recusados como remetente", async () => {
  for (const email of ["contact@otiagopereira.dev", "dono@example.com"]) {
    const response = await send({ ...valid, email, captchaToken: "token" });
    assert.deepEqual([response.status, (await response.json()).fields], [400, ["email"]]);
  }
  assert.equal(sentEmails.length, 0);
});

test("produção sem chave do captcha recusa em vez de liberar", async () => {
  delete process.env.TURNSTILE_SECRET_KEY;
  process.env.VERCEL_ENV = "production";
  assert.equal((await send(valid)).status, 500);
  assert.equal(sentEmails.length, 0);
});

test("honeypot simula sucesso sem enviar", async () => {
  assert.equal((await send({ ...valid, website: "spam" })).status, 200);
  assert.equal(sentEmails.length, 0);
});

test("corpo inválido retorna 400 com os campos e corpo grande retorna 413", async () => {
  assert.equal((await send("{x")).status, 400);
  const response = await send({ ...valid, email: "a@ex.c" });
  assert.deepEqual([response.status, (await response.json()).fields], [400, ["email"]]);
  assert.equal((await send(valid, undefined, { "content-length": "20000" })).status, 413);
});

test("erros de digitação não gastam o limite, mas o sexto envio é bloqueado", async () => {
  const ip = "10.1.0.1";
  const body = { ...valid, captchaToken: "token" };
  for (let i = 0; i < 6; i++) assert.equal((await send({ ...valid, email: "x" }, ip)).status, 400);
  for (let i = 0; i < 5; i++) assert.equal((await send(body, ip)).status, 200);
  const blocked = await send(body, ip);
  assert.equal(blocked.status, 429);
  assert.ok(Number(blocked.headers.get("retry-after")) > 0);
});
