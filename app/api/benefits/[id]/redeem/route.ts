import { NextResponse } from "next/server";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/server";

const schema = z.object({
  studentWallet: z.string().min(32).max(64),
  credentialId: z.string().uuid().optional(),
});

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = schema.parse(await req.json());
    const supabase = createServiceClient();

    const { data: benefit, error: benefitError } = await supabase
      .from("benefits")
      .select("id, active")
      .eq("id", id)
      .single();
    if (benefitError || !benefit || !benefit.active) {
      return NextResponse.json({ error: "Beneficio no disponible." }, { status: 404 });
    }

    if (body.credentialId) {
      const { data: credential } = await supabase
        .from("credentials")
        .select("id, student_wallet, status")
        .eq("id", body.credentialId)
        .single();
      if (!credential || credential.student_wallet !== body.studentWallet || credential.status !== "active") {
        return NextResponse.json(
          { error: "Necesitas una credencial activa para canjear este beneficio." },
          { status: 400 }
        );
      }
    }

    const { data, error } = await supabase
      .from("benefit_redemptions")
      .insert({
        benefit_id: id,
        student_wallet: body.studentWallet,
        credential_id: body.credentialId ?? null,
        status: "confirmed",
      })
      .select()
      .single();
    if (error) throw error;

    return NextResponse.json({ redemption: data });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Error al canjear el beneficio" },
      { status: 400 }
    );
  }
}
