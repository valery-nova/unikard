export type CredentialType = "campus_id" | "hackathon" | "course" | "workshop" | "event";

export const CREDENTIAL_TYPES: { value: CredentialType; label: string; category: string }[] = [
  { value: "campus_id", label: "Carnet universitario", category: "identidad" },
  { value: "hackathon", label: "Participación en hackathon", category: "logros" },
  { value: "course", label: "Curso completado", category: "logros" },
  { value: "workshop", label: "Taller", category: "logros" },
  { value: "event", label: "Evento asistido", category: "actividad" },
];

/** Contenido canónico que se hashea con SHA-256 y se registra on-chain. */
export interface CredentialCore {
  student: string;
  type: string;
  title: string;
  institutionId: string;
  institutionName: string;
  studentName: string;
  major: string;
  enrollmentId: string;
  description: string;
  issuedBy: string;
}

export interface Profile {
  id: string;
  wallet: string;
  display_name: string;
  avatar_url: string | null;
  role: "student" | "issuer" | "admin";
  created_at: string;
  updated_at: string;
}

export interface Institution {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logo_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface IssuerAuthorization {
  id: string;
  wallet: string;
  institution_id: string;
  role: "issuer" | "admin";
  authorized: boolean;
  created_at: string;
  updated_at: string;
}

export interface Credential {
  id: string;
  credential_id: string;
  pda: string;
  student_wallet: string;
  issuer_wallet: string;
  institution_id: string | null;
  type: CredentialType;
  title: string;
  description: string;
  category: string;
  student_name: string;
  major: string;
  enrollment_id: string;
  document: CredentialCore;
  content_hash: string;
  tx_signature: string;
  status: "active" | "revoked";
  issued_at: string;
  expires_at: string;
  revoked_at: string | null;
  revoke_tx_signature: string | null;
  created_at: string;
  updated_at: string;
}

export interface Benefit {
  id: string;
  institution_id: string | null;
  merchant: string;
  title: string;
  description: string;
  discount_type: "percent" | "fixed";
  discount_value: number;
  conditions: string;
  category: string;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface BenefitRedemption {
  id: string;
  benefit_id: string;
  credential_id: string | null;
  student_wallet: string;
  status: "confirmed" | "cancelled";
  redeemed_at: string;
  created_at: string;
}
