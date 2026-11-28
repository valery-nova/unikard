import { NextResponse } from "next/server";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/server";
import { fetchOnchainCredential, getConnection } from "@/lib/solana/program";
import { verifyTxCallsProgram } from "@/lib/solana/verify-tx";
import { PublicKey } from "@solana/web3.js";

const schema = z.object({
  txSignature: z.string().min(64).max(100),
});

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = schema.parse(await req.json());
    const supabase = createServiceClient();

    const { data: credential, error: fetchError } = await supabase
      .from("credentials")
      .select("*")
      .eq("credential_id", id)
      .single();
    if (fetchError || !credential) {
      return NextResponse.json({ error: "Credencial no encontrada." }, { status: 404 });
    }
    if (credential.status === "revoked") {
      return NextResponse.json({ error: "La credencial ya está revocada." }, { status: 400 });
    }

    const connection = getConnection();
    if (!(await verifyTxCallsProgram(body.txSignature, connection))) {
      return NextResponse.json(
        { error: "La transacción de revocación no es válida en Solana Devnet." },
        { status: 400 }
      );
    }

    const onchain = await fetchOnchainCredential(new PublicKey(credential.pda));
    if (!onchain || !onchain.revoked) {
      return NextResponse.json(
        { error: "La credencial no aparece revocada en la blockchain." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("credentials")
      .update({
        status: "revoked",
        revoked_at: new Date().toISOString(),
        revoke_tx_signature: body.txSignature,
      })
      .eq("credential_id", id)
      .select()
      .single();
    if (error) throw error;

    return NextResponse.json({ credential: data });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Error al revocar la credencial" },
      { status: 400 }
    );
  }
}
