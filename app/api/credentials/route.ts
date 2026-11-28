import { NextResponse } from "next/server";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/server";
import { credentialHashHex } from "@/lib/hash";
import type { CredentialCore } from "@/lib/types";
import { credentialPda, fetchOnchainCredential, getConnection } from "@/lib/solana/program";
import { verifyTxCallsProgram } from "@/lib/solana/verify-tx";
import { PublicKey } from "@solana/web3.js";

const coreSchema = z.object({
  student: z.string().min(32).max(64),
  type: z.string().min(1).max(32),
  title: z.string().min(1).max(120),
  institutionId: z.string().min(1).max(64),
  institutionName: z.string().min(1).max(120),
  studentName: z.string().max(120).default(""),
  major: z.string().max(120).default(""),
  enrollmentId: z.string().max(64).default(""),
  description: z.string().max(500).default(""),
  issuedBy: z.string().min(32).max(64),
});

const schema = z.object({
  credentialId: z.string().min(8).max(64),
  pda: z.string().min(32).max(64),
  studentWallet: z.string().min(32).max(64),
  issuerWallet: z.string().min(32).max(64),
  institutionId: z.string().min(1).max(64),
  type: z.enum(["campus_id", "hackathon", "course", "workshop", "event"]),
  title: z.string().min(1).max(120),
  description: z.string().max(500).default(""),
  category: z.string().max(64).default("general"),
  studentName: z.string().max(120).default(""),
  major: z.string().max(120).default(""),
  enrollmentId: z.string().max(64).default(""),
  document: coreSchema,
  contentHash: z.string().regex(/^[0-9a-f]{64}$/),
  txSignature: z.string().min(64).max(100),
  expiresAt: z.string().min(10).max(40),
});

function bufToHex(buf: unknown): string {
  if (Buffer.isBuffer(buf)) return buf.toString("hex");
  if (buf instanceof Uint8Array) return Buffer.from(buf).toString("hex");
  if (Array.isArray(buf)) return Buffer.from(buf).toString("hex");
  return "";
}

export async function POST(req: Request) {
  try {
    const body = schema.parse(await req.json());
    const document = body.document as CredentialCore;
    const connection = getConnection();

    // 1. El hash declarado debe corresponder al documento canónico.
    const recomputed = await credentialHashHex(document);
    if (recomputed !== body.contentHash) {
      return NextResponse.json(
        { error: "El hash no coincide con el documento de la credencial." },
        { status: 400 }
      );
    }

    // 2. La transacción debe existir, haber sido exitosa e invocar al programa.
    if (!(await verifyTxCallsProgram(body.txSignature, connection))) {
      return NextResponse.json(
        { error: "La transacción de emisión no es válida en Solana Devnet." },
        { status: 400 }
      );
    }

    // 3. El estado on-chain debe coincidir con lo declarado.
    const issuerKey = new PublicKey(body.issuerWallet);
    const [pda] = credentialPda(issuerKey, body.credentialId);
    if (pda.toBase58() !== body.pda) {
      return NextResponse.json({ error: "La dirección PDA no coincide." }, { status: 400 });
    }
    const onchain = await fetchOnchainCredential(pda);
    if (!onchain) {
      return NextResponse.json(
        { error: "No existe la credencial en la blockchain." },
        { status: 400 }
      );
    }
    const onchainHash = bufToHex(onchain.credentialHash as never);
    if (
      onchain.issuer.toBase58() !== body.issuerWallet ||
      onchain.student.toBase58() !== body.studentWallet ||
      onchainHash !== body.contentHash ||
      onchain.revoked ||
      onchain.expiresAt.toNumber() !== Math.floor(new Date(body.expiresAt).getTime() / 1000)
    ) {
      return NextResponse.json(
        { error: "Los datos on-chain no coinciden con la credencial." },
        { status: 400 }
      );
    }

    // 4. La institución debe existir y coincidir con el documento.
    const supabase = createServiceClient();
    const { data: institution, error: instError } = await supabase
      .from("institutions")
      .select("id, name")
      .eq("id", body.institutionId)
      .single();
    if (instError || !institution) {
      return NextResponse.json({ error: "Institución no encontrada." }, { status: 400 });
    }
    if (institution.name !== document.institutionName) {
      return NextResponse.json(
        { error: "El nombre de la institución no coincide." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("credentials")
      .insert({
        credential_id: body.credentialId,
        pda: body.pda,
        student_wallet: body.studentWallet,
        issuer_wallet: body.issuerWallet,
        institution_id: body.institutionId,
        type: body.type,
        title: body.title,
        description: body.description,
        category: body.category,
        student_name: body.studentName,
        major: body.major,
        enrollment_id: body.enrollmentId,
        document,
        content_hash: body.contentHash,
        tx_signature: body.txSignature,
        status: "active",
        issued_at: new Date(onchain.issuedAt.toNumber() * 1000).toISOString(),
        expires_at: body.expiresAt,
      })
      .select()
      .single();
    if (error) throw error;

    return NextResponse.json({ credential: data });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Error al registrar la credencial" },
      { status: 400 }
    );
  }
}
