import { z } from "zod";
import { CONTACT_LIMITS as limits } from "./contact-limits.ts";

export const contactSchema = z.object({
  name: z.string().trim().min(limits.name.min).max(limits.name.max).regex(/^[^\p{Cc}\p{Zl}\p{Zp}]+$/u),
  email: z.string().trim().max(limits.email.max).email(),
  message: z.string().trim().min(limits.message.min).max(limits.message.max),
  website: z.string().max(200).optional(),
  captchaToken: z.string().max(2048).optional(),
});

const HTML_ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => HTML_ENTITIES[char]);
}

const OWN_DOMAIN = "otiagopereira.dev";

// O Gmail ignora pontos e tudo após "+", então variações chegam à mesma caixa.
function normalizeEmail(email: string) {
  const [local, domain] = email.trim().toLowerCase().split("@");
  if (domain !== "gmail.com" && domain !== "googlemail.com") return `${local}@${domain}`;
  return `${local.split("+")[0].replaceAll(".", "")}@gmail.com`;
}

export function isOwnerEmail(email: string, ownerInbox: string) {
  const normalized = normalizeEmail(email);
  const domain = normalized.split("@")[1];
  return domain === OWN_DOMAIN || domain.endsWith(`.${OWN_DOMAIN}`) || normalized === normalizeEmail(ownerInbox);
}

const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 5;
const requestsByIp = new Map<string, { count: number; resetAt: number }>();

// shortcut: contador por instância do servidor (na Vercel há várias); o limite global é a regra do Firewall descrita no README.
export function registerRequest(ip: string, now = Date.now()) {
  for (const [key, entry] of requestsByIp) {
    if (entry.resetAt <= now) requestsByIp.delete(key);
  }

  const entry = requestsByIp.get(ip) ?? { count: 0, resetAt: now + WINDOW_MS };
  entry.count += 1;
  requestsByIp.set(ip, entry);

  return {
    allowed: entry.count <= MAX_REQUESTS,
    retryAfterSeconds: Math.ceil((entry.resetAt - now) / 1000),
  };
}

export async function isCaptchaValid(secret: string, token: string | undefined, ip: string) {
  if (!token) return false;

  try {
    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret, response: token, remoteip: ip }),
      signal: AbortSignal.timeout(5000),
    });
    const result = await response.json();
    if (result.success !== true) console.error("Turnstile rejected token:", result["error-codes"]);
    return result.success === true;
  } catch (err) {
    console.error("Turnstile verification failed:", err);
    return false;
  }
}
