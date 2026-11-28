import { AnchorProvider, Program } from "@coral-xyz/anchor";
import { Connection, PublicKey } from "@solana/web3.js";
import idl from "@/lib/idl/proofpass_registry.json";
import { PROGRAM_ID, RPC_URL } from "@/lib/config";

export const programId = new PublicKey(PROGRAM_ID);

export function getConnection(): Connection {
  return new Connection(RPC_URL, "confirmed");
}

const readOnlyWallet = {
  publicKey: programId,
  signTransaction: async <T>(tx: T): Promise<T> => tx,
  signAllTransactions: async <T>(txs: T[]): Promise<T[]> => txs,
};

/** Instancia de solo lectura del programa (servidor / verificación). */
export function getProgram(connection = getConnection()): Program<any> {
  const provider = new AnchorProvider(connection, readOnlyWallet as never, {
    commitment: "confirmed",
  });
  return new Program(idl as never, provider) as unknown as Program<any>;
}

export function registryPda(): [PublicKey, number] {
  return PublicKey.findProgramAddressSync([Buffer.from("registry")], programId);
}

export function credentialPda(
  issuer: PublicKey,
  credentialId: string
): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [Buffer.from("credential"), issuer.toBuffer(), Buffer.from(credentialId)],
    programId
  );
}

export interface OnchainCredential {
  issuer: PublicKey;
  student: PublicKey;
  credentialHash: number[];
  issuedAt: { toNumber(): number };
  expiresAt: { toNumber(): number };
  revoked: boolean;
}

export async function fetchOnchainCredential(
  pda: PublicKey
): Promise<OnchainCredential | null> {
  try {
    const program = getProgram();
    const account = await (program.account as any).credential.fetch(pda);
    return account as OnchainCredential;
  } catch {
    return null;
  }
}
