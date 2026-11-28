"use client";

import { AnchorProvider, Program } from "@coral-xyz/anchor";
import { useAnchorWallet, useConnection } from "@solana/wallet-adapter-react";
import idl from "@/lib/idl/proofpass_registry.json";

/** Programa Anchor con la wallet conectada (firmar transacciones). */
export function useUnikardProgram() {
  const { connection } = useConnection();
  const wallet = useAnchorWallet();
  if (!wallet) return null;
  const provider = new AnchorProvider(connection, wallet, {
    commitment: "confirmed",
  });
  const program = new Program(idl as never, provider) as unknown as Program<any>;
  return { program, connection, wallet, provider };
}
