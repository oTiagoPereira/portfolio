import assert from "node:assert/strict";
import { test } from "node:test";
import { contactSchema, escapeHtml, isCaptchaValid, isOwnerEmail, registerRequest } from "./contact.ts";

const valid = { name: "Ana", email: "ana@example.com", message: "Uma mensagem válida" };

test("schema aceita contato válido e recusa limites excedidos", () => {
  assert.equal(contactSchema.safeParse(valid).success, true);
  assert.equal(contactSchema.safeParse({ ...valid, message: "a".repeat(1001) }).success, false);
  assert.equal(contactSchema.safeParse({ ...valid, name: "a".repeat(101) }).success, false);
  assert.equal(contactSchema.safeParse({ ...valid, name: "Ana\r\nBcc: x" }).success, false);
  assert.equal(contactSchema.safeParse({ ...valid, message: " ".repeat(20) }).success, false);
});

test("escapeHtml neutraliza marcação", () => {
  assert.equal(escapeHtml(`<a href="x">'&'</a>`), "&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;");
});

test("isOwnerEmail reconhece o domínio próprio e variações do email pessoal", () => {
  const owner = "dono.teste@gmail.com";
  for (const email of ["x@otiagopereira.dev", "X@OTiagoPereira.dev", "x@mail.otiagopereira.dev", "DonoTeste@gmail.com", "d.onoteste+a@googlemail.com"]) {
    assert.equal(isOwnerEmail(email, owner), true, email);
  }
  for (const email of ["ana@example.com", "x@otiagopereira.dev.com", "x@naotiagopereira.dev", "donoteste@example.com"]) {
    assert.equal(isOwnerEmail(email, owner), false, email);
  }
});

test("limite bloqueia o sexto envio, isola IPs e libera após a janela", () => {
  for (let i = 0; i < 5; i++) assert.equal(registerRequest("1.1.1.1", 0).allowed, true);
  assert.deepEqual(registerRequest("1.1.1.1", 0), { allowed: false, retryAfterSeconds: 600 });
  assert.equal(registerRequest("2.2.2.2", 0).allowed, true);
  assert.equal(registerRequest("1.1.1.1", 600_000).allowed, true);
});

test("captcha recusa token ausente, resposta negativa e falha de rede", async (t) => {
  assert.equal(await isCaptchaValid("secret", undefined, "1.1.1.1"), false);
  t.mock.method(console, "error", () => {});
  const fetchMock = t.mock.method(globalThis, "fetch", async () => Response.json({ success: false }));
  assert.equal(await isCaptchaValid("secret", "token", "1.1.1.1"), false);
  fetchMock.mock.mockImplementation(async () => Response.json({ success: true }));
  assert.equal(await isCaptchaValid("secret", "token", "1.1.1.1"), true);
  fetchMock.mock.mockImplementation(async () => { throw new Error("offline"); });
  assert.equal(await isCaptchaValid("secret", "token", "1.1.1.1"), false);
});
