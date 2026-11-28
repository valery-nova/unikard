import type { Benefit, Credential, Institution, Profile } from "@/lib/types";

export const DEMO_WALLET = "Demo7UnikardStudentWallet11111111111111111111";
export const DEMO_CREDENTIAL_ID = "demo-campus-id-2026";

export const DEMO_PROFILE: Profile = {
  id: "demo-profile-1",
  wallet: DEMO_WALLET,
  display_name: "Sofía Martínez",
  avatar_url: null,
  role: "student",
  created_at: "2026-08-15T10:00:00.000Z",
  updated_at: "2026-11-28T12:00:00.000Z",
};

export const DEMO_INSTITUTIONS: Institution[] = [
  {
    id: "inst-demo-1",
    name: "Universidad Demo",
    slug: "universidad-demo",
    description: "Institución académica conectada a UNIKARD en Solana Devnet.",
    logo_url: null,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
  },
];

export const DEMO_CREDENTIALS: Credential[] = [
  {
    id: "cred-uuid-1",
    credential_id: DEMO_CREDENTIAL_ID,
    pda: "7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU",
    student_wallet: DEMO_WALLET,
    issuer_wallet: "HiQU2aecj76H3DwuZgKda3A8bFwkcdxGXcVogRsUnhwV",
    institution_id: "inst-demo-1",
    type: "campus_id",
    title: "Carnet Universitario 2026-II",
    description: "Identidad estudiantil oficial verificable en Solana Devnet.",
    category: "identidad",
    student_name: "Sofía Martínez",
    major: "Ing. en Sistemas Computacionales",
    enrollment_id: "UK-2026-0482",
    document: {
      student: DEMO_WALLET,
      type: "campus_id",
      title: "Carnet Universitario 2026-II",
      institutionId: "inst-demo-1",
      institutionName: "Universidad Demo",
      studentName: "Sofía Martínez",
      major: "Ing. en Sistemas Computacionales",
      enrollmentId: "UK-2026-0482",
      description: "Identidad estudiantil oficial verificable en Solana Devnet.",
      issuedBy: "HiQU2aecj76H3DwuZgKda3A8bFwkcdxGXcVogRsUnhwV",
    },
    content_hash: "8f4c2e1b9a7d603f5e2c1a8b4d7e9f0c3a5b6d8e1f2a4c6e8b0d2f4a6c8e0b2d",
    tx_signature: "5VERv8NMvzbJMEkV8xnrLkEaWRtSz9CosKDYjCJjBRnbJLgp8uirBgmQpjKhoR4tjF3ZpRzrFmBV6UjKdiSZkQUW",
    status: "active",
    issued_at: "2026-08-15T10:00:00.000Z",
    expires_at: "2027-02-28T23:59:59.000Z",
    revoked_at: null,
    revoke_tx_signature: null,
    created_at: "2026-08-15T10:00:00.000Z",
    updated_at: "2026-08-15T10:00:00.000Z",
  },
  {
    id: "cred-uuid-2",
    credential_id: "demo-hackathon-dev3pack",
    pda: "9yKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgB12",
    student_wallet: DEMO_WALLET,
    issuer_wallet: "HiQU2aecj76H3DwuZgKda3A8bFwkcdxGXcVogRsUnhwV",
    institution_id: "inst-demo-1",
    type: "hackathon",
    title: "1er Lugar · Hackathon Solana Campus",
    description: "Proyecto ganador en track de Identidad Descentralizada.",
    category: "logros",
    student_name: "Sofía Martínez",
    major: "Ing. en Sistemas Computacionales",
    enrollment_id: "UK-2026-0482",
    document: {
      student: DEMO_WALLET,
      type: "hackathon",
      title: "1er Lugar · Hackathon Solana Campus",
      institutionId: "inst-demo-1",
      institutionName: "Universidad Demo",
      studentName: "Sofía Martínez",
      major: "Ing. en Sistemas Computacionales",
      enrollmentId: "UK-2026-0482",
      description: "Proyecto ganador en track de Identidad Descentralizada.",
      issuedBy: "HiQU2aecj76H3DwuZgKda3A8bFwkcdxGXcVogRsUnhwV",
    },
    content_hash: "2a9d4f6e8c1b3a5d7f9e0c2b4a6d8f0e1c3b5a7d9f1e3c5b7a9d0f2e4c6b8a0d",
    tx_signature: "3Kt8xNMvzbJMEkV8xnrLkEaWRtSz9CosKDYjCJjBRnbJLgp8uirBgmQpjKhoR4tjF3ZpRzrFmBV6UjKdiSZkABC",
    status: "active",
    issued_at: "2026-10-12T18:30:00.000Z",
    expires_at: "2028-10-12T23:59:59.000Z",
    revoked_at: null,
    revoke_tx_signature: null,
    created_at: "2026-10-12T18:30:00.000Z",
    updated_at: "2026-10-12T18:30:00.000Z",
  },
  {
    id: "cred-uuid-3",
    credential_id: "demo-course-rust-anchor",
    pda: "4zKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgC34",
    student_wallet: DEMO_WALLET,
    issuer_wallet: "HiQU2aecj76H3DwuZgKda3A8bFwkcdxGXcVogRsUnhwV",
    institution_id: "inst-demo-1",
    type: "course",
    title: "Certificado Rust & Anchor Smart Contracts",
    description: "Aprobado con distinción (98/100) · 40 horas prácticas.",
    category: "logros",
    student_name: "Sofía Martínez",
    major: "Ing. en Sistemas Computacionales",
    enrollment_id: "UK-2026-0482",
    document: {
      student: DEMO_WALLET,
      type: "course",
      title: "Certificado Rust & Anchor Smart Contracts",
      institutionId: "inst-demo-1",
      institutionName: "Universidad Demo",
      studentName: "Sofía Martínez",
      major: "Ing. en Sistemas Computacionales",
      enrollmentId: "UK-2026-0482",
      description: "Aprobado con distinción (98/100) · 40 horas prácticas.",
      issuedBy: "HiQU2aecj76H3DwuZgKda3A8bFwkcdxGXcVogRsUnhwV",
    },
    content_hash: "7b3e5a9c1d4f6a8b0c2e4d6f8a0b2c4e6d8f0a2b4c6e8d0f2a4b6c8e0d2f4a6b",
    tx_signature: "2Mn9xNMvzbJMEkV8xnrLkEaWRtSz9CosKDYjCJjBRnbJLgp8uirBgmQpjKhoR4tjF3ZpRzrFmBV6UjKdiSZkXYZ",
    status: "active",
    issued_at: "2026-11-05T14:15:00.000Z",
    expires_at: "2028-11-05T23:59:59.000Z",
    revoked_at: null,
    revoke_tx_signature: null,
    created_at: "2026-11-05T14:15:00.000Z",
    updated_at: "2026-11-05T14:15:00.000Z",
  },
];

export const DEMO_BENEFITS: Benefit[] = [
  {
    id: "ben-1",
    institution_id: "inst-demo-1",
    merchant: "Cafetería Central",
    title: "Café 20% para estudiantes",
    description: "Descuento en bebidas y snacks con carnet UNIKARD vigente.",
    discount_type: "percent",
    discount_value: 20,
    conditions: "Mostrar QR dinámico verificado. Lunes a viernes.",
    category: "alimentación",
    active: true,
    created_at: "2026-08-01T00:00:00.000Z",
    updated_at: "2026-08-01T00:00:00.000Z",
  },
  {
    id: "ben-2",
    institution_id: "inst-demo-1",
    merchant: "Librería Campus",
    title: "Libros 15% de descuento",
    description: "15% en libros de texto y material académico.",
    discount_type: "percent",
    discount_value: 15,
    conditions: "No acumulable con otras promociones.",
    category: "educación",
    active: true,
    created_at: "2026-08-01T00:00:00.000Z",
    updated_at: "2026-08-01T00:00:00.000Z",
  },
  {
    id: "ben-3",
    institution_id: "inst-demo-1",
    merchant: "Gym Campus",
    title: "Membresía 30% primer mes",
    description: "Acceso completo a zona de musculación y clases grupales.",
    discount_type: "percent",
    discount_value: 30,
    conditions: "Solo estudiantes con credencial universitaria válida.",
    category: "salud",
    active: true,
    created_at: "2026-08-01T00:00:00.000Z",
    updated_at: "2026-08-01T00:00:00.000Z",
  },
  {
    id: "ben-4",
    institution_id: "inst-demo-1",
    merchant: "Coworking Hub",
    title: "Día gratis de coworking",
    description: "Un día de coworking gratis por semana con sala de estudio.",
    discount_type: "fixed",
    discount_value: 100,
    conditions: "Reservar en mostrador con QR.",
    category: "productividad",
    active: true,
    created_at: "2026-08-01T00:00:00.000Z",
    updated_at: "2026-08-01T00:00:00.000Z",
  },
];

export interface AccessLogItem {
  id: string;
  place: string;
  category: "campus" | "comercio" | "gimnasio" | "biblioteca";
  timestamp: string;
  verified: boolean;
}

export const DEMO_ACCESS_LOGS: AccessLogItem[] = [
  {
    id: "acc-1",
    place: "Biblioteca Central",
    category: "biblioteca",
    timestamp: "Hoy · 14:25",
    verified: true,
  },
  {
    id: "acc-2",
    place: "Cafetería Central (-20%)",
    category: "comercio",
    timestamp: "Hoy · 10:12",
    verified: true,
  },
  {
    id: "acc-3",
    place: "Gimnasio Campus",
    category: "gimnasio",
    timestamp: "Ayer · 18:40",
    verified: true,
  },
];

export interface CourseRecord {
  code: string;
  name: string;
  semester: string;
  grade: string;
  credits: number;
  status: "Aprobada" | "En curso";
}

export const DEMO_COURSES: CourseRecord[] = [
  { code: "SIS-401", name: "Criptografía y Blockchain", semester: "2026-II", grade: "9.8", credits: 8, status: "En curso" },
  { code: "SIS-312", name: "Arquitectura de Software", semester: "2026-I", grade: "9.5", credits: 8, status: "Aprobada" },
  { code: "SIS-305", name: "Sistemas Distribuidos", semester: "2026-I", grade: "9.4", credits: 8, status: "Aprobada" },
  { code: "MAT-210", name: "Álgebra Lineal Aplicada", semester: "2025-II", grade: "9.2", credits: 6, status: "Aprobada" },
];

export const ALLOWED_EDU_DOMAINS = [
  "universidad.edu",
  "unikard.edu",
  "edu.mx",
  "edu.ar",
  "edu.co",
  "edu.pe",
  "edu.es",
  "edu",
];
