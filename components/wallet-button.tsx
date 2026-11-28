"use client";

import React from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import { Button } from "@/components/ui/button";
import { shortAddress } from "@/lib/config";
import { Wallet, Copy, LogOut } from "lucide-react";

export function WalletButton() {
  const { publicKey, connected, disconnect, wallet } = useWallet();
  const { setVisible } = useWalletModal();
  const [copied, setCopied] = React.useState(false);

  if (!connected || !publicKey) {
    return (
      <Button onClick={() => setVisible(true)} className="gap-2">
        <Wallet className="h-4 w-4" />
        Conectar wallet
      </Button>
    );
  }

  const address = publicKey.toBase58();

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="secondary"
        size="sm"
        className="gap-2 font-mono text-xs"
        onClick={async () => {
          await navigator.clipboard.writeText(address);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }}
        title={wallet?.adapter.name ?? "Wallet"}
      >
        <Copy className="h-3.5 w-3.5" />
        {copied ? "Copiado" : shortAddress(address)}
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8"
        onClick={() => disconnect()}
        title="Desconectar"
      >
        <LogOut className="h-4 w-4" />
      </Button>
    </div>
  );
}
