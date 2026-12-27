import { NextResponse } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import { contactSchema, escapeHtml, isCaptchaValid, isOwnerEmail, registerRequest } from "@/lib/contact";

const MAX_BODY_BYTES = 16_384;

function getResend() {
  const key = process.env.RESEND_API_KEY;
  if (!key || key === "re_...") return null;
  return new Resend(key);
}

function getClientIp(request: Request) {
  return request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
}

export async function POST(request: Request) {
  try {
    if (Number(request.headers.get("content-length")) > MAX_BODY_BYTES) {
      return NextResponse.json({ error: "Dados inválidos" }, { status: 413 });
    }

    const parsed = contactSchema.safeParse(await request.json().catch(() => null));

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dados inválidos", fields: Object.keys(z.flattenError(parsed.error).fieldErrors) },
        { status: 400 }
      );
    }

    const { name, email, message, website, captchaToken } = parsed.data;

    // Campo invisível: só robôs preenchem. Responde sucesso para não revelar o bloqueio.
    if (website) return NextResponse.json({ success: true });

    const ip = getClientIp(request);
    const { allowed, retryAfterSeconds } = registerRequest(ip);

    if (!allowed) {
      return NextResponse.json(
        { error: "Muitos envios. Tente novamente mais tarde." },
        { status: 429, headers: { "Retry-After": String(retryAfterSeconds) } }
      );
    }

    const captchaSecret = process.env.TURNSTILE_SECRET_KEY;
    if (!captchaSecret && process.env.VERCEL_ENV === "production") {
      console.error("TURNSTILE_SECRET_KEY is missing in production");
      return NextResponse.json({ error: "Configuração de captcha incompleta" }, { status: 500 });
    }
    if (captchaSecret && !(await isCaptchaValid(captchaSecret, captchaToken, ip))) {
      return NextResponse.json({ error: "Captcha inválido" }, { status: 403 });
    }

    const resend = getResend();
    const contactEmail = process.env.CONTACT_EMAIL;

    if (!resend || !contactEmail) {
      console.error("Resend API key or CONTACT_EMAIL is missing/invalid");
      return NextResponse.json(
        { error: "Configuração de e-mail incompleta" },
        { status: 500 }
      );
    }

    // Só depois do captcha, para não servir de teste automático de qual é o email pessoal.
    if (isOwnerEmail(email, contactEmail)) {
      return NextResponse.json({ error: "Dados inválidos", fields: ["email"] }, { status: 400 });
    }

    const { error } = await resend.emails.send({
      from: "Portfolio <onboarding@resend.dev>",
      to: contactEmail,
      subject: `Novo contato: ${name}`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; background-color: #f9f9f9; padding: 20px; border: 1px solid #eeeeee; border-radius: 8px;">
          <h2 style="color: #333333; border-bottom: 2px solid #ff5600; padding-bottom: 10px;">Nova mensagem do Portfólio</h2>

          <div style="margin-top: 20px;">
            <p style="margin: 5px 0;"><strong>Nome:</strong> ${escapeHtml(name)}</p>
            <p style="margin: 5px 0;"><strong>E-mail:</strong> <a href="mailto:${escapeHtml(email)}" style="color: #ff5600; text-decoration: none;">${escapeHtml(email)}</a></p>
          </div>

          <div style="margin-top: 25px; background-color: #ffffff; padding: 15px; border-radius: 6px; border-left: 4px solid #ff5600;">
            <p style="margin: 0; white-space: pre-wrap; color: #555555; line-height: 1.6;">${escapeHtml(message)}</p>
          </div>

          <div style="margin-top: 30px; font-size: 12px; color: #888888; text-align: center;">
            <p>Este e-mail foi enviado automaticamente através do formulário de contato do seu portfólio.</p>
          </div>
        </div>
      `,
      replyTo: email,
    });

    if (error) {
      console.error("Resend error:", error);
      return NextResponse.json(
        { error: "Erro ao enviar e-mail" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Internal server error:", err);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}
