"use client";

import { Suspense } from "react";
import { BottomNav } from "@/components/bottom-nav";
import { DynamicQRModal } from "@/components/dynamic-qr-modal";
import { DemoFlowShell } from "@/components/demo-flow-shell";
import { useUnikardSession } from "@/lib/demo-context";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { qrOpen, closeQr, qrCredentialId, qrStudentName } = useUnikardSession();

  return (
    <Suspense fallback={null}>
      <DemoFlowShell
        bottomNav={
          <Suspense fallback={null}>
            <BottomNav />
          </Suspense>
        }
      >
        {children}
        <DynamicQRModal
          open={qrOpen}
          onClose={closeQr}
          credentialId={qrCredentialId}
          studentName={qrStudentName}
        />
      </DemoFlowShell>
    </Suspense>
  );
}
