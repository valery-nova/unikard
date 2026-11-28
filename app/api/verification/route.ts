import { NextResponse } from "next/server";
import { z } from "zod";
import { ALLOWED_EDU_DOMAINS } from "@/lib/demo-data";

const requestOtpSchema = z.object({
  action: z.literal("request_otp"),
  email: z.string().email(),
});

const verifyOtpSchema = z.object({
  action: z.literal("verify_otp"),
  email: z.string().email(),
  code: z.string().regex(/^\d{6}$/),
  scholarshipFileName: z.string().max(160).optional().nullable(),
});

function isAllowedDomain(email: string): { allowed: boolean; domain: string } {
  const domain = email.split("@")[1]?.toLowerCase() ?? "";
  const allowed = ALLOWED_EDU_DOMAINS.some(
    (d) => domain === d || domain.endsWith(`.${d}`)
  );
  return { allowed, domain };
}

export async function POST(req: Request) {
  try {
    const raw = await req.json();

    if (raw?.action === "request_otp") {
      const { email } = requestOtpSchema.parse(raw);
      const { allowed, domain } = isAllowedDomain(email);

      if (!allowed) {
        return NextResponse.json(
          {
            error: `El dominio "${domain}" no está en la lista de instituciones autorizadas (usa un correo .edu o @universidad.edu).`,
          },
          { status: 400 }
        );
      }

      // Demo OTP code for instant verification without SMTP
      return NextResponse.json({
        ok: true,
        domain,
        demoOtp: "482910",
        message: "Código de verificación enviado a tu correo institucional.",
      });
    }

    if (raw?.action === "verify_otp") {
      const { email, code, scholarshipFileName } = verifyOtpSchema.parse(raw);
      const { allowed } = isAllowedDomain(email);
      if (!allowed) {
        return NextResponse.json({ error: "Dominio institucional inválido." }, { status: 400 });
      }
      if (code !== "482910") {
        return NextResponse.json(
          { error: "Código OTP incorrecto. Usa 482910 para la demo." },
          { status: 400 }
        );
      }

      return NextResponse.json({
        verified: true,
        email,
        scholarshipFileName: scholarshipFileName ?? null,
        verifiedAt: new Date().toISOString(),
      });
    }

    return NextResponse.json({ error: "Acción no soportada." }, { status: 400 });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Error en verificación institucional" },
      { status: 400 }
    );
  }
}
