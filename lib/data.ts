"use client";

import { createBrowserClient, hasSupabaseEnv } from "@/lib/supabase/client";
import type { Benefit, Credential, Institution, IssuerAuthorization, Profile } from "@/lib/types";
import {
  DEMO_ACCESS_LOGS,
  DEMO_BENEFITS,
  DEMO_CREDENTIALS,
  DEMO_INSTITUTIONS,
  DEMO_PROFILE,
  DEMO_WALLET,
  type AccessLogItem,
} from "@/lib/demo-data";

export async function fetchProfile(wallet: string): Promise<Profile | null> {
  if (wallet === DEMO_WALLET || !hasSupabaseEnv()) {
    return wallet === DEMO_WALLET ? DEMO_PROFILE : null;
  }
  try {
    const { data } = await createBrowserClient()
      .from("profiles")
      .select("*")
      .eq("wallet", wallet)
      .maybeSingle();
    return data as Profile | null;
  } catch {
    return null;
  }
}

export async function fetchInstitutions(): Promise<Institution[]> {
  if (!hasSupabaseEnv()) return DEMO_INSTITUTIONS;
  try {
    const { data } = await createBrowserClient().from("institutions").select("*").order("name");
    return (data ?? DEMO_INSTITUTIONS) as Institution[];
  } catch {
    return DEMO_INSTITUTIONS;
  }
}

export async function fetchIssuerAuth(wallet: string): Promise<IssuerAuthorization[]> {
  if (!hasSupabaseEnv()) return [];
  try {
    const { data } = await createBrowserClient()
      .from("issuer_authorizations")
      .select("*")
      .eq("wallet", wallet)
      .eq("authorized", true);
    return (data ?? []) as IssuerAuthorization[];
  } catch {
    return [];
  }
}

export async function fetchCredentialsByStudent(wallet: string): Promise<Credential[]> {
  if (wallet === DEMO_WALLET || !hasSupabaseEnv()) {
    return wallet === DEMO_WALLET ? DEMO_CREDENTIALS : [];
  }
  try {
    const { data } = await createBrowserClient()
      .from("credentials")
      .select("*")
      .eq("student_wallet", wallet)
      .order("issued_at", { ascending: false });
    return (data ?? []) as Credential[];
  } catch {
    return [];
  }
}

export async function fetchCredentialsByIssuer(wallet: string): Promise<Credential[]> {
  if (!hasSupabaseEnv()) return [];
  try {
    const { data } = await createBrowserClient()
      .from("credentials")
      .select("*")
      .eq("issuer_wallet", wallet)
      .order("issued_at", { ascending: false });
    return (data ?? []) as Credential[];
  } catch {
    return [];
  }
}

export async function fetchBenefits(): Promise<Benefit[]> {
  if (!hasSupabaseEnv()) return DEMO_BENEFITS;
  try {
    const { data } = await createBrowserClient()
      .from("benefits")
      .select("*")
      .eq("active", true)
      .order("merchant");
    return (data && data.length > 0 ? data : DEMO_BENEFITS) as Benefit[];
  } catch {
    return DEMO_BENEFITS;
  }
}

export async function fetchCredentialById(credentialId: string): Promise<Credential | null> {
  const demoMatch = DEMO_CREDENTIALS.find((c) => c.credential_id === credentialId);
  if (demoMatch) return demoMatch;
  if (!hasSupabaseEnv()) return null;
  try {
    const { data } = await createBrowserClient()
      .from("credentials")
      .select("*")
      .eq("credential_id", credentialId)
      .maybeSingle();
    return data as Credential | null;
  } catch {
    return null;
  }
}

export async function fetchRecentAccesses(wallet: string): Promise<AccessLogItem[]> {
  if (wallet === DEMO_WALLET || !hasSupabaseEnv()) {
    return DEMO_ACCESS_LOGS;
  }
  try {
    const { data } = await createBrowserClient()
      .from("benefit_redemptions")
      .select("id, redeemed_at, status, benefits(merchant, title)")
      .eq("student_wallet", wallet)
      .order("redeemed_at", { ascending: false })
      .limit(5);

    if (!data || data.length === 0) return DEMO_ACCESS_LOGS;

    return data.map((row: Record<string, unknown>) => {
      const benefit = row.benefits as { merchant?: string; title?: string } | null;
      return {
        id: String(row.id),
        place: benefit?.merchant ?? benefit?.title ?? "Punto de acceso",
        category: "comercio",
        timestamp: new Date(String(row.redeemed_at)).toLocaleString("es", {
          day: "2-digit",
          month: "short",
          hour: "2-digit",
          minute: "2-digit",
        }),
        verified: row.status === "confirmed",
      };
    });
  } catch {
    return DEMO_ACCESS_LOGS;
  }
}
