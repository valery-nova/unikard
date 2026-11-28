"use client";

import { useEffect, useState } from "react";
import { Connection, PublicKey } from "@solana/web3.js";
import { RPC_URL, PROGRAM_ID } from "@/lib/config";
import { credentialHashHex } from "@/lib/hash";
import { fetchCredentialById } from "@/lib/data";
import type { Credential } from "@/lib/types";
import type { VerifyState } from "@/components/status-badge";

const programId = new PublicKey(PROGRAM_ID);

function credentialPda(issuer: string, credentialId: string): PublicKey {
  const [pda] = PublicKey.findProgramAddressSync(
    [
      new TextEncoder().encode("credential"),
      new PublicKey(issuer).toBytes(),
      new TextEncoder().encode(credentialId),
    ],
    programId
  );
  return pda;
}

interface DecodedCredential {
  issuer: string;
  student: string;
  hashHex: string;
  expiresAt: number;
  revoked: boolean;
}

function decodeCredential(data: Uint8Array): DecodedCredential | null {
  // 8 disc + 32 issuer + 32 student + 32 hash + 8 issued + 8 expires + 1 revoked
  if (data.length < 121) return null;
  const hashBytes = data.slice(72, 104);
  const hashHex = Array.from(hashBytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  return {
    issuer: new PublicKey(data.slice(8, 40)).toBase58(),
    student: new PublicKey(data.slice(40, 72)).toBase58(),
    hashHex,
    expiresAt: Number(view.getBigInt64(112, true)),
    revoked: data[120] === 1,
  };
}

async function fetchDecoded(pda: PublicKey): Promise<DecodedCredential | null> {
  const connection = new Connection(RPC_URL, "confirmed");
  const info = await connection.getAccountInfo(pda);
  if (!info || info.data.length < 121) return null;
  return decodeCredential(info.data);
}

export async function fetchOnchainState(credential: Credential): Promise<VerifyState> {
  try {
    const pda = credentialPda(credential.issuer_wallet, credential.credential_id);
    const decoded = await fetchDecoded(pda);
    if (!decoded) return "notfound";
    if (decoded.revoked || credential.status === "revoked") return "revoked";
    const now = Math.floor(Date.now() / 1000);
    if (decoded.expiresAt <= now) return "expired";
    const expectedHash = await credentialHashHex(credential.document);
    if (decoded.hashHex !== expectedHash || decoded.hashHex !== credential.content_hash) return "mismatch";
    if (decoded.student !== credential.student_wallet) return "mismatch";
    return "valid";
  } catch {
    return "notfound";
  }
}

export async function fetchOnchainStateBatch(
  credentials: Credential[]
): Promise<Record<string, VerifyState>> {
  const result: Record<string, VerifyState> = {};
  if (credentials.length === 0) return result;
  const connection = new Connection(RPC_URL, "confirmed");
  const pdas = credentials.map((c) => credentialPda(c.issuer_wallet, c.credential_id));
  try {
    const infos = await connection.getMultipleAccountsInfo(pdas);
    const now = Math.floor(Date.now() / 1000);
    await Promise.all(
      credentials.map(async (c, i) => {
        const info = infos[i];
        if (!info) {
          result[c.credential_id] = "notfound";
          return;
        }
        const decoded = decodeCredential(info.data);
        if (!decoded) {
          result[c.credential_id] = "notfound";
          return;
        }
        if (decoded.revoked || c.status === "revoked") {
          result[c.credential_id] = "revoked";
          return;
        }
        if (decoded.expiresAt <= now) {
          result[c.credential_id] = "expired";
          return;
        }
        const expectedHash = await credentialHashHex(c.document);
        result[c.credential_id] =
          decoded.hashHex === expectedHash && decoded.hashHex === c.content_hash && decoded.student === c.student_wallet
            ? "valid"
            : "mismatch";
      })
    );
  } catch {
    for (const c of credentials) result[c.credential_id] = "notfound";
  }
  return result;
}

export function useCredentialDetail(credentialId: string) {
  const [credential, setCredential] = useState<Credential | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchCredentialById(credentialId)
      .then(setCredential)
      .finally(() => setLoading(false));
  }, [credentialId]);

  return { credential, loading };
}
