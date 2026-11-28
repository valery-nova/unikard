"use client";

import { useEffect, useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { WalletButton } from "@/components/wallet-button";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/status-badge";
import { fetchCredentialsByIssuer, fetchInstitutions, fetchIssuerAuth } from "@/lib/data";
import { useUnikardProgram } from "@/lib/solana/use-program";
import { credentialPda, programId, registryPda } from "@/lib/solana/program";
import { credentialHashArray, credentialHashHex } from "@/lib/hash";
import type { Credential, CredentialCore, Institution } from "@/lib/types";
import { CREDENTIAL_TYPES } from "@/lib/types";
import { BN } from "@coral-xyz/anchor";
import { PublicKey, SystemProgram } from "@solana/web3.js";
import { ExternalLink, Send, ShieldAlert, Stamp } from "lucide-react";

export default function EmitirPage() {
  const { publicKey, connected } = useWallet();
  const wallet = publicKey?.toBase58() ?? null;
  const ctx = useUnikardProgram();
  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const [onchainRole, setOnchainRole] = useState<"admin" | "issuer" | "none" | "uninit">("none");
  const [newIssuerAddr, setNewIssuerAddr] = useState("");
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [issued, setIssued] = useState<Credential[]>([]);
  const [loadedWallet, setLoadedWallet] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [lastTx, setLastTx] = useState<string | null>(null);

  const [form, setForm] = useState({
    studentWallet: "",
    institutionId: "",
    type: "hackathon" as string,
    title: "",
    description: "",
    studentName: "",
    major: "",
    enrollmentId: "",
    validDays: "365",
  });

  useEffect(() => {
    if (!connected || !wallet) return;
    let cancelled = false;
    (async () => {
      const [auth, insts, creds] = await Promise.all([
        fetchIssuerAuth(wallet),
        fetchInstitutions(),
        fetchCredentialsByIssuer(wallet),
      ]);
      if (cancelled) return;
      setAuthorized(auth.length > 0);
      setInstitutions(insts);
      setIssued(creds);
      if (insts.length > 0) setForm((f) => ({ ...f, institutionId: insts[0].id }));

      if (ctx) {
        try {
          const [regPda] = registryPda();
          const reg = await (ctx.program.account as Record<string, { fetch: (p: PublicKey) => Promise<{ admin: PublicKey; issuers: PublicKey[] }> }>).registry.fetch(regPda);
          const isAdmin = reg.admin.toBase58() === wallet;
          const isIssuer = reg.issuers.some((k) => k.toBase58() === wallet);
          if (!cancelled) {
            setOnchainRole(isAdmin ? "admin" : isIssuer ? "issuer" : "none");
            if (isAdmin || isIssuer) setAuthorized(true);
          }
        } catch {
          if (!cancelled) setOnchainRole("uninit");
        }
      }
      if (!cancelled) setLoadedWallet(wallet);
    })();
    return () => {
      cancelled = true;
    };
  }, [connected, wallet, ctx]);

  const loading = Boolean(connected && wallet) && loadedWallet !== wallet;

  async function addIssuerOnchain() {
    if (!ctx || !wallet || !newIssuerAddr.trim()) return;
    setBusy(true);
    setMessage(null);
    try {
      const [regPda] = registryPda();
      const methods = ctx.program.methods as unknown as {
        addIssuer: (k: PublicKey) => {
          accounts: (a: { registry: PublicKey; admin: PublicKey }) => {
            rpc: () => Promise<string>;
          };
        };
      };
      const sig = await methods
        .addIssuer(new PublicKey(newIssuerAddr.trim()))
        .accounts({
          registry: regPda,
          admin: ctx.wallet.publicKey,
        })
        .rpc();
      setLastTx(sig);
      setMessage({ type: "ok", text: "Emisor autorizado on-chain en Solana Devnet." });
      setNewIssuerAddr("");
    } catch (e) {
      setMessage({ type: "err", text: e instanceof Error ? e.message : "Error autorizando emisor" });
    } finally {
      setBusy(false);
    }
  }

  function set<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function issue() {
    if (!ctx || !wallet) return;
    setBusy(true);
    setMessage(null);
    setLastTx(null);
    try {
      const institution = institutions.find((i) => i.id === form.institutionId);
      if (!institution) throw new Error("Selecciona una institución.");
      if (!form.studentWallet) throw new Error("Ingresa la wallet del estudiante.");
      if (!form.title.trim()) throw new Error("Ingresa un título para la credencial.");

      // 32 chars máx: límite de seed PDA en Solana
      const credentialId = crypto.randomUUID().replace(/-/g, "");
      const document: CredentialCore = {
        student: form.studentWallet,
        type: form.type,
        title: form.title.trim(),
        institutionId: institution.id,
        institutionName: institution.name,
        studentName: form.studentName.trim(),
        major: form.major.trim(),
        enrollmentId: form.enrollmentId.trim(),
        description: form.description.trim(),
        issuedBy: wallet,
      };
      const hashArray = await credentialHashArray(document);
      const contentHash = await credentialHashHex(document);
      const expiresAt = Math.floor(Date.now() / 1000) + Number(form.validDays) * 86400;
      const [pda] = credentialPda(new PublicKey(wallet), credentialId);

      const signature = await (ctx.program.methods as any)
        .issueCredential(
          credentialId,
          new PublicKey(form.studentWallet),
          hashArray,
          new BN(expiresAt)
        )
        .accounts({
          registry: PublicKey.findProgramAddressSync(
            [new TextEncoder().encode("registry")],
            programId
          )[0],
          credential: pda,
          issuer: ctx.wallet.publicKey,
          systemProgram: SystemProgram.programId,
        })
        .rpc();

      const res = await fetch("/api/credentials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          credentialId,
          pda: pda.toBase58(),
          studentWallet: form.studentWallet,
          issuerWallet: wallet,
          institutionId: institution.id,
          type: form.type,
          title: form.title.trim(),
          description: form.description.trim(),
          category: CREDENTIAL_TYPES.find((t) => t.value === form.type)?.category ?? "general",
          studentName: form.studentName.trim(),
          major: form.major.trim(),
          enrollmentId: form.enrollmentId.trim(),
          document,
          contentHash,
          txSignature: signature,
          expiresAt: new Date(expiresAt * 1000).toISOString(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Error al guardar la credencial");

      setLastTx(signature);
      setMessage({ type: "ok", text: "Credencial emitida y verificada en Solana Devnet." });
      setIssued((prev) => [data.credential, ...prev]);
      setForm((f) => ({ ...f, title: "", description: "", studentName: "", major: "", enrollmentId: "" }));
    } catch (e) {
      setMessage({ type: "err", text: e instanceof Error ? e.message : "Error al emitir" });
    } finally {
      setBusy(false);
    }
  }

  async function revoke(credential: Credential) {
    if (!ctx || !wallet) return;
    setBusy(true);
    setMessage(null);
    try {
      const [pda] = credentialPda(new PublicKey(wallet), credential.credential_id);
      const signature = await (ctx.program.methods as any)
        .revokeCredential(credential.credential_id)
        .accounts({
          registry: PublicKey.findProgramAddressSync(
            [new TextEncoder().encode("registry")],
            programId
          )[0],
          credential: pda,
          issuer: new PublicKey(credential.issuer_wallet),
          authority: ctx.wallet.publicKey,
        })
        .rpc();

      const res = await fetch(`/api/credentials/${credential.credential_id}/revoke`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ txSignature: signature }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Error al revocar");
      setLastTx(signature);
      setMessage({ type: "ok", text: "Credencial revocada en Solana Devnet." });
      setIssued((prev) =>
        prev.map((c) =>
          c.credential_id === credential.credential_id
            ? { ...c, status: "revoked" as const, revoked_at: new Date().toISOString() }
            : c
        )
      );
    } catch (e) {
      setMessage({ type: "err", text: e instanceof Error ? e.message : "Error al revocar" });
    } finally {
      setBusy(false);
    }
  }

  if (!connected) {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-center">
        <Stamp className="h-12 w-12 text-electric" />
        <h1 className="text-2xl font-bold">Panel del emisor</h1>
        <p className="text-cloud/60">Conecta la wallet autorizada para emitir credenciales.</p>
        <WalletButton />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold">Panel del emisor</h1>
        <p className="text-sm text-cloud/50">Emitir y revocar credenciales en Solana Devnet</p>
      </header>

      {onchainRole === "admin" && (
        <Card className="border-mint/35 bg-mint/10">
          <CardContent className="space-y-2.5 p-4 text-xs">
            <p className="font-semibold text-mint">Rol On-Chain: Admin del Registro</p>
            <div className="flex gap-2">
              <Input
                value={newIssuerAddr}
                onChange={(e) => setNewIssuerAddr(e.target.value)}
                placeholder="Wallet a autorizar como emisor"
                className="font-mono text-xs"
              />
              <Button size="sm" onClick={addIssuerOnchain} disabled={busy || !newIssuerAddr.trim()}>
                Autorizar
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {!authorized && (
        <Card className="border-amber-500/40">
          <CardContent className="flex items-start gap-3 p-4 text-sm">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
            <p className="text-cloud/80">
              Esta wallet no aparece como emisor autorizado. La autorización real la valida el
              programa en Solana; si la wallet está autorizada on-chain, la emisión funcionará
              igualmente.
            </p>
          </CardContent>
        </Card>
      )}

      {message && (
        <div
          className={`rounded-xl p-3 text-sm ${
            message.type === "ok" ? "bg-mint/15 text-mint" : "bg-red-500/15 text-red-400"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span>{message.text}</span>
            {lastTx && (
              <a
                href={`https://explorer.solana.com/tx/${lastTx}?cluster=devnet`}
                target="_blank"
                rel="noreferrer"
                className="flex shrink-0 items-center gap-1 text-xs underline"
              >
                Ver tx <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>
      )}

      <Card>
        <CardContent className="space-y-3 p-4">
          <h2 className="font-semibold">Emitir credencial</h2>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label>Wallet del estudiante</Label>
              {wallet && (
                <button
                  type="button"
                  onClick={() => set("studentWallet", wallet)}
                  className="text-[11px] font-semibold text-mint hover:underline"
                >
                  Usar mi wallet
                </button>
              )}
            </div>
            <Input value={form.studentWallet} onChange={(e) => set("studentWallet", e.target.value)} placeholder="Dirección Solana del estudiante" className="font-mono text-xs" />
          </div>
          <div className="space-y-1.5">
            <Label>Institución</Label>
            <select
              className="w-full rounded-lg border border-slate bg-midnight px-3 py-2 text-sm"
              value={form.institutionId}
              onChange={(e) => set("institutionId", e.target.value)}
            >
              {institutions.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Tipo</Label>
              <select
                className="w-full rounded-lg border border-slate bg-midnight px-3 py-2 text-sm"
                value={form.type}
                onChange={(e) => set("type", e.target.value)}
              >
                {CREDENTIAL_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>Vigencia (días)</Label>
              <Input type="number" min={1} value={form.validDays} onChange={(e) => set("validDays", e.target.value)} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Título</Label>
            <Input value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="Ej. Hackathon Dev3pack 2026" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Nombre del estudiante</Label>
              <Input value={form.studentName} onChange={(e) => set("studentName", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Carrera</Label>
              <Input value={form.major} onChange={(e) => set("major", e.target.value)} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Matrícula (opcional)</Label>
            <Input value={form.enrollmentId} onChange={(e) => set("enrollmentId", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Descripción</Label>
            <Textarea value={form.description} onChange={(e) => set("description", e.target.value)} placeholder="Detalle de la credencial (se guarda fuera de la blockchain)" />
          </div>
          <Button onClick={issue} disabled={busy} className="w-full">
            <Send className="mr-2 h-4 w-4" />
            {busy ? "Firmando en tu wallet…" : "Emitir y firmar en Solana"}
          </Button>
        </CardContent>
      </Card>

      <div className="space-y-2">
        <h2 className="font-semibold">Credenciales emitidas</h2>
        {issued.length === 0 ? (
          <Card>
            <CardContent className="p-4 text-sm text-cloud/60">Aún no has emitido credenciales.</CardContent>
          </Card>
        ) : (
          issued.map((c) => (
            <Card key={c.id}>
              <CardContent className="flex items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="truncate font-medium">{c.title}</p>
                  <p className="text-xs text-cloud/50">
                    {c.student_wallet.slice(0, 6)}…{c.student_wallet.slice(-4)} ·{" "}
                    {new Date(c.issued_at).toLocaleDateString("es")}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <StatusBadge state={c.status === "revoked" ? "revoked" : "valid"} />
                  {c.status === "active" && (
                    <Button size="sm" variant="destructive" onClick={() => revoke(c)} disabled={busy}>
                      Revocar
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
