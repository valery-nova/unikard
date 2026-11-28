"use client";

import { createBrowserClient } from "@/lib/supabase/client";
import type { Benefit, Credential, Institution, IssuerAuthorization, Profile } from "@/lib/types";

export async function fetchProfile(wallet: string): Promise<Profile | null> {
  const { data } = await createBrowserClient().from("profiles").select("*").eq("wallet", wallet).maybeSingle();
  return data as Profile | null;
}

export async function fetchInstitutions(): Promise<Institution[]> {
  const { data } = await createBrowserClient().from("institutions").select("*").order("name");
  return (data ?? []) as Institution[];
}

export async function fetchIssuerAuth(wallet: string): Promise<IssuerAuthorization[]> {
  const { data } = await createBrowserClient()
    .from("issuer_authorizations")
    .select("*")
    .eq("wallet", wallet)
    .eq("authorized", true);
  return (data ?? []) as IssuerAuthorization[];
}

export async function fetchCredentialsByStudent(wallet: string): Promise<Credential[]> {
  const { data } = await createBrowserClient()
    .from("credentials")
    .select("*")
    .eq("student_wallet", wallet)
    .order("issued_at", { ascending: false });
  return (data ?? []) as Credential[];
}

export async function fetchCredentialsByIssuer(wallet: string): Promise<Credential[]> {
  const { data } = await createBrowserClient()
    .from("credentials")
    .select("*")
    .eq("issuer_wallet", wallet)
    .order("issued_at", { ascending: false });
  return (data ?? []) as Credential[];
}

export async function fetchBenefits(): Promise<Benefit[]> {
  const { data } = await createBrowserClient().from("benefits").select("*").eq("active", true).order("merchant");
  return (data ?? []) as Benefit[];
}

export async function fetchCredentialById(credentialId: string): Promise<Credential | null> {
  const { data } = await createBrowserClient()
    .from("credentials")
    .select("*")
    .eq("credential_id", credentialId)
    .maybeSingle();
  return data as Credential | null;
}
