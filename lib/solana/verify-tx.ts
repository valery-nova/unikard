import { Connection, PublicKey } from "@solana/web3.js";
import { programId } from "@/lib/solana/program";

/**
 * Verifica que la firma exista, haya sido exitosa y que la transacción
 * invoque a nuestro programa en Devnet.
 */
export async function verifyTxCallsProgram(
  signature: string,
  connection = new Connection(
    process.env.NEXT_PUBLIC_SOLANA_RPC_URL ?? "https://api.devnet.solana.com",
    "confirmed"
  )
): Promise<boolean> {
  try {
    const tx = await connection.getTransaction(signature, {
      commitment: "confirmed",
      maxSupportedTransactionVersion: 0,
    });
    if (!tx || tx.meta?.err) return false;

    const message = tx.transaction.message as {
      accountKeys?: PublicKey[];
      staticAccountKeys?: PublicKey[];
      instructions: { programIdIndex: number }[];
    };
    const keys = message.staticAccountKeys ?? message.accountKeys ?? [];
    const programIndex = keys.findIndex((k) => k.equals(programId));
    if (programIndex === -1) return false;
    return message.instructions.some((ix) => ix.programIdIndex === programIndex);
  } catch {
    return false;
  }
}
