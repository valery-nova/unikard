// Setup de UNIKARD en Solana Devnet + Supabase.
// Uso: node scripts/devnet-setup.mjs
import fs from "node:fs";
import { createHash } from "node:crypto";
import * as anchor from "@coral-xyz/anchor";
import BN from "bn.js";
const { Program } = anchor;
import {
  Connection,
  Keypair,
  PublicKey,
  SystemProgram,
  Transaction,
} from "@solana/web3.js";

const RPC = "https://api.devnet.solana.com";
const IDL_PATH = new URL("../lib/idl/proofpass_registry.json", import.meta.url).pathname;
const idl = JSON.parse(fs.readFileSync(IDL_PATH, "utf8"));
const PROGRAM_ID = new PublicKey(idl.address);

const ADMIN_PATH = `${process.env.HOME}/.config/solana/id.json`;
const ISSUER_PATH = `${process.env.HOME}/.config/unikard-demo-issuer.json`;
const STUDENT_WALLET = "Ft2mnYEhSwCowEjkJTY6tFWHa3PKhTqjzVx2dyJRhX62";

const SUPABASE_URL = (process.env.SUPABASE_URL ?? "").replace(/\/rest\/v1\/?$/, "");
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!SERVICE_KEY) throw new Error("Falta SUPABASE_SERVICE_ROLE_KEY");

const connection = new Connection(RPC, "confirmed");
const admin = Keypair.fromSecretKey(Uint8Array.from(JSON.parse(fs.readFileSync(ADMIN_PATH, "utf8"))));

function loadOrCreateIssuer() {
  if (fs.existsSync(ISSUER_PATH)) {
    return Keypair.fromSecretKey(Uint8Array.from(JSON.parse(fs.readFileSync(ISSUER_PATH, "utf8"))));
  }
  const kp = Keypair.generate();
  fs.writeFileSync(ISSUER_PATH, JSON.stringify(Array.from(kp.secretKey)));
  fs.chmodSync(ISSUER_PATH, 0o600);
  return kp;
}
const issuer = loadOrCreateIssuer();

async function sb(path, options = {}) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      "Content-Type": "application/json",
      ...(options.headers ?? {}),
    },
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`Supabase ${path}: ${res.status} ${text}`);
  return text ? JSON.parse(text) : null;
}

function canonicalJson(c) {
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

const [registryPda] = PublicKey.findProgramAddressSync(
  [Buffer.from("registry")],
  PROGRAM_ID
);

async function main() {
  console.log("Admin:", admin.publicKey.toBase58());
  console.log("Issuer:", issuer.publicKey.toBase58());
  console.log("Student:", STUDENT_WALLET);
  console.log("Program:", PROGRAM_ID.toBase58());

  // 0. Fondos para el issuer si hacen falta (transferencia normal, el faucet RPC está cerrado)
  const issuerBal = await connection.getBalance(issuer.publicKey);
  const adminBal = await connection.getBalance(admin.publicKey);
  console.log("Balance admin:", adminBal / 1e9, "SOL · issuer:", issuerBal / 1e9, "SOL");
  if (issuerBal < 50_000_000 && adminBal > 150_000_000) {
    console.log("Transfiriendo 0.1 SOL de admin a issuer...");
    const tx = new Transaction().add(
      SystemProgram.transfer({
        fromPubkey: admin.publicKey,
        toPubkey: issuer.publicKey,
        lamports: 100_000_000,
      })
    );
    const sig = await connection.sendTransaction(tx, [admin]);
    await connection.confirmTransaction(sig, "confirmed");
    console.log("transfer tx:", sig);
  }

  const adminProvider = new anchor.AnchorProvider(
    connection,
    new anchor.Wallet(admin),
    { commitment: "confirmed" }
  );
  const issuerProvider = new anchor.AnchorProvider(
    connection,
    new anchor.Wallet(issuer),
    { commitment: "confirmed" }
  );
  const adminProgram = new Program(idl, adminProvider);
  const issuerProgram = new Program(idl, issuerProvider);

  // 1. initialize_registry (solo si no existe)
  const registryInfo = await connection.getAccountInfo(registryPda);
  if (!registryInfo) {
    console.log("Inicializando registry...");
    const sig = await adminProgram.methods
      .initializeRegistry()
      .accounts({
        registry: registryPda,
        admin: admin.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .rpc();
    console.log("initialize_registry tx:", sig);
  } else {
    console.log("Registry ya inicializado.");
  }

  // 2. add_issuer (solo si no está)
  const registry = await adminProgram.account.registry.fetch(registryPda);
  const issuerList = registry.issuers.map((p) => p.toBase58());
  if (!issuerList.includes(issuer.publicKey.toBase58())) {
    console.log("Agregando issuer...");
    const sig = await adminProgram.methods
      .addIssuer(issuer.publicKey)
      .accounts({ registry: registryPda, admin: admin.publicKey })
      .rpc();
    console.log("add_issuer tx:", sig);
  } else {
    console.log("Issuer ya autorizado on-chain.");
  }

  // 3. Institución demo desde Supabase
  const institutions = await sb(
    "institutions?select=id,name&name=ilike.*Universidad*Demo*"
  );
  if (!institutions.length) throw new Error("No existe la institución demo en Supabase");
  const institution = institutions[0];
  console.log("Institución:", institution.name, institution.id);

  // 4. Credencial de ejemplo (campus_id) para el estudiante demo
  const credentialId = crypto.randomUUID().replace(/-/g, "");
  const document = {
    student: STUDENT_WALLET,
    type: "campus_id",
    title: "Carnet Universitario UNIKARD",
    institutionId: institution.id,
    institutionName: institution.name,
    studentName: "Estudiante Demo",
    major: "Ingeniería en Sistemas",
    enrollmentId: "2026-0001",
    description:
      "Credencial de demostración del carnet universitario verificable en Solana Devnet.",
    issuedBy: issuer.publicKey.toBase58(),
  };
  const hashBytes = createHash("sha256").update(canonicalJson(document)).digest();
  const contentHash = hashBytes.toString("hex");
  const expiresAt = new BN(Math.floor(Date.now() / 1000) + 365 * 86400);
  const [pda] = PublicKey.findProgramAddressSync(
    [
      Buffer.from("credential"),
      issuer.publicKey.toBuffer(),
      Buffer.from(credentialId),
    ],
    PROGRAM_ID
  );

  console.log("Emitiendo credencial on-chain...");
  const issueSig = await issuerProgram.methods
    .issueCredential(credentialId, new PublicKey(STUDENT_WALLET), Array.from(hashBytes), expiresAt)
    .accounts({
      registry: registryPda,
      credential: pda,
      issuer: issuer.publicKey,
      systemProgram: SystemProgram.programId,
    })
    .rpc();
  console.log("issue_credential tx:", issueSig);

  // 5. issuer_authorizations en Supabase
  await sb("issuer_authorizations", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates" },
    body: JSON.stringify([
      {
        wallet: issuer.publicKey.toBase58(),
        institution_id: institution.id,
        role: "issuer",
        authorized: true,
      },
    ]),
  });
  console.log("issuer_authorizations OK");

  // 6. credentials en Supabase
  const issuedAtSec = Math.floor(Date.now() / 1000);
  await sb("credentials", {
    method: "POST",
    body: JSON.stringify([
      {
        credential_id: credentialId,
        pda: pda.toBase58(),
        student_wallet: STUDENT_WALLET,
        issuer_wallet: issuer.publicKey.toBase58(),
        institution_id: institution.id,
        type: "campus_id",
        title: document.title,
        description: document.description,
        category: "general",
        student_name: document.studentName,
        major: document.major,
        enrollment_id: document.enrollmentId,
        document,
        content_hash: contentHash,
        tx_signature: issueSig,
        status: "active",
        issued_at: new Date(issuedAtSec * 1000).toISOString(),
        expires_at: new Date(expiresAt.toNumber() * 1000).toISOString(),
      },
    ]),
  });
  console.log("credentials OK");

  console.log("\n=== RESUMEN ===");
  console.log("program_id:", PROGRAM_ID.toBase58());
  console.log("registry_pda:", registryPda.toBase58());
  console.log("issuer:", issuer.publicKey.toBase58());
  console.log("credential_id:", credentialId);
  console.log("pda:", pda.toBase58());
  console.log("issue_tx:", issueSig);
  console.log("verify_path: /verificar/" + credentialId);
}

main().catch((e) => {
  console.error("ERROR:", e.message ?? e);
  process.exit(1);
});
