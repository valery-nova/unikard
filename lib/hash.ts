import type { CredentialCore } from "@/lib/types";

/** JSON canónico del documento de credencial (orden de claves fijo). */
export function canonicalCredentialJson(c: CredentialCore): string {
  return JSON.stringify({
    student: c.student,
    type: c.type,
    title: c.title,
    institutionId: c.institutionId,
    institutionName: c.institutionName,
    studentName: c.studentName,
    major: c.major,
    enrollmentId: c.enrollmentId,
    description: c.description,
    issuedBy: c.issuedBy,
  });
}

export async function sha256Bytes(text: string): Promise<Uint8Array> {
  const data = new TextEncoder().encode(text);
  const buf = new ArrayBuffer(data.length);
  new Uint8Array(buf).set(data);
  const digest = await crypto.subtle.digest("SHA-256", buf);
  return new Uint8Array(digest);
}

export async function credentialHashHex(core: CredentialCore): Promise<string> {
  const bytes = await sha256Bytes(canonicalCredentialJson(core));
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Formato esperado por el programa Anchor para el argumento [u8; 32]. */
export async function credentialHashArray(core: CredentialCore): Promise<number[]> {
  return Array.from(await sha256Bytes(canonicalCredentialJson(core)));
}

export function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
