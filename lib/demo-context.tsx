"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { DEMO_CREDENTIAL_ID, DEMO_WALLET } from "@/lib/demo-data";
import { MOCK_STUDENT } from "@/data/mockStudent";

interface UnikardSessionContextValue {
  activeWallet: string | null;
  isDemo: boolean;
  isConnectedOrDemo: boolean;
  authenticated: boolean;
  loginWithDemo: (email?: string) => void;
  logoutDemo: () => void;
  enableDemo: () => void;
  disableDemo: () => void;
  qrOpen: boolean;
  qrCredentialId: string;
  qrStudentName: string;
  openQr: (credentialId?: string, studentName?: string) => void;
  closeQr: () => void;
  sheerVerified: boolean;
  institutionalEmail: string | null;
  scholarshipProofName: string | null;
  setSheerVerification: (email: string, proofName?: string | null) => void;
  faceIdEnabled: boolean;
  setFaceIdEnabled: (v: boolean) => void;
  twoFactorEnabled: boolean;
  setTwoFactorEnabled: (v: boolean) => void;
  accessAlertsEnabled: boolean;
  setAccessAlertsEnabled: (v: boolean) => void;
}

const UnikardSessionContext = createContext<UnikardSessionContextValue | null>(null);

export function UnikardSessionProvider({ children }: { children: React.ReactNode }) {
  const { publicKey, connected, disconnect } = useWallet();
  const realWallet = publicKey?.toBase58() ?? null;

  const [demoEnabled, setDemoEnabled] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [qrCredentialId, setQrCredentialId] = useState(DEMO_CREDENTIAL_ID);
  const [qrStudentName, setQrStudentName] = useState(MOCK_STUDENT.name);
  const [sheerVerified, setSheerVerified] = useState(true);
  const [institutionalEmail, setInstitutionalEmail] = useState<string | null>(MOCK_STUDENT.email);
  const [scholarshipProofName, setScholarshipProofName] = useState<string | null>(
    MOCK_STUDENT.scholarship.proofFileName
  );
  const [faceIdEnabled, setFaceIdEnabled] = useState(true);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);
  const [accessAlertsEnabled, setAccessAlertsEnabled] = useState(true);

  useEffect(() => {
    const id = setTimeout(() => {
      try {
        const savedAuth = localStorage.getItem("unikard_auth");
        if (savedAuth === "1") setAuthenticated(true);
        const savedEmail = localStorage.getItem("unikard_sheer_email");
        if (savedEmail) {
          setSheerVerified(true);
          setInstitutionalEmail(savedEmail);
        }
        const savedProof = localStorage.getItem("unikard_scholarship_proof");
        if (savedProof) setScholarshipProofName(savedProof);
      } catch {
        // ignore storage errors
      }
    }, 0);
    return () => clearTimeout(id);
  }, []);

  const loginWithDemo = useCallback((email?: string) => {
    setDemoEnabled(true);
    setAuthenticated(true);
    if (email) {
      setInstitutionalEmail(email);
      setSheerVerified(true);
    }
    try {
      localStorage.setItem("unikard_demo_mode", "1");
      localStorage.setItem("unikard_auth", "1");
      if (email) localStorage.setItem("unikard_sheer_email", email);
    } catch {
      // ignore
    }
  }, []);

  const logoutDemo = useCallback(() => {
    setAuthenticated(false);
    setQrOpen(false);
    if (connected) {
      disconnect().catch(() => {});
    }
    try {
      localStorage.setItem("unikard_auth", "0");
    } catch {
      // ignore
    }
  }, [connected, disconnect]);

  const enableDemo = useCallback(() => loginWithDemo(), [loginWithDemo]);
  const disableDemo = useCallback(() => {
    setDemoEnabled(false);
    setAuthenticated(false);
  }, []);

  const openQr = useCallback((credentialId?: string, studentName?: string) => {
    if (credentialId) setQrCredentialId(credentialId);
    if (studentName) setQrStudentName(studentName);
    setQrOpen(true);
  }, []);

  const closeQr = useCallback(() => setQrOpen(false), []);

  const setSheerVerification = useCallback((email: string, proofName?: string | null) => {
    setSheerVerified(true);
    setInstitutionalEmail(email);
    if (proofName !== undefined) setScholarshipProofName(proofName);
    try {
      localStorage.setItem("unikard_sheer_email", email);
      if (proofName) localStorage.setItem("unikard_scholarship_proof", proofName);
    } catch {
      // ignore
    }
  }, []);

  const isDemo = !connected && demoEnabled;
  const activeWallet = connected && realWallet ? realWallet : isDemo ? DEMO_WALLET : null;
  const effectiveAuthenticated = connected || authenticated;
  const isConnectedOrDemo = Boolean(activeWallet) && effectiveAuthenticated;

  return (
    <UnikardSessionContext.Provider
      value={{
        activeWallet,
        isDemo,
        isConnectedOrDemo,
        authenticated: effectiveAuthenticated,
        loginWithDemo,
        logoutDemo,
        enableDemo,
        disableDemo,
        qrOpen,
        qrCredentialId,
        qrStudentName,
        openQr,
        closeQr,
        sheerVerified,
        institutionalEmail,
        scholarshipProofName,
        setSheerVerification,
        faceIdEnabled,
        setFaceIdEnabled,
        twoFactorEnabled,
        setTwoFactorEnabled,
        accessAlertsEnabled,
        setAccessAlertsEnabled,
      }}
    >
      {children}
    </UnikardSessionContext.Provider>
  );
}

export function useUnikardSession() {
  const ctx = useContext(UnikardSessionContext);
  if (!ctx) {
    throw new Error("useUnikardSession debe usarse dentro de UnikardSessionProvider");
  }
  return ctx;
}
