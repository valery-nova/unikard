export interface MockAccessItem {
  id: string;
  place: string;
  time: string;
  category: "biblioteca" | "gimnasio" | "cafeteria" | "laboratorio";
  status: "Verificado" | "Pendiente";
}

export interface MockCertificate {
  id: string;
  title: string;
  issuer: string;
  issuedAt: string;
  txHash: string;
  pda: string;
  status: "Verificado en Solana";
}

export interface MockBenefit {
  id: string;
  merchant: string;
  discount: string;
  description: string;
  category: string;
}

export interface MockCourse {
  code: string;
  name: string;
  semester: string;
  credits: number;
  grade: string;
  status: "Aprobada" | "En curso";
}

export interface MockStudentData {
  name: string;
  email: string;
  university: string;
  major: string;
  semester: string;
  enrollmentId: string;
  validity: string;
  scholarship: {
    name: string;
    coverage: string;
    status: "Vigente" | "En revisión";
    proofFileName: string | null;
  };
  solana: {
    walletShort: string;
    walletFull: string;
    txHash: string;
    txSignature: string;
    network: string;
  };
  progress: {
    completedCredits: number;
    totalCredits: number;
    gpa: string;
  };
  recentAccesses: MockAccessItem[];
  certificates: MockCertificate[];
  benefits: MockBenefit[];
  courses: MockCourse[];
}

export const MOCK_STUDENT: MockStudentData = {
  name: "Valeria Mendoza",
  email: "valeria.mendoza@uni.edu",
  university: "Universidad Tecnológica Nacional",
  major: "Ing. en Sistemas Computacionales",
  semester: "7mo Semestre · 2026-II",
  enrollmentId: "UK-2026-0482",
  validity: "Ago 2026 — Feb 2027",
  scholarship: {
    name: "Beca Excelencia Académica",
    coverage: "50% Colegiatura + Beneficios Campus",
    status: "Vigente",
    proofFileName: "constancia_beca_2026_II.pdf",
  },
  solana: {
    walletShort: "7xKX…gAsU",
    walletFull: "7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU",
    txHash: "5VERv8NM…SZkQUW",
    txSignature:
      "5VERv8NMvzbJMEkV8xnrLkEaWRtSz9CosKDYjCJjBRnbJLgp8uirBgmQpjKhoR4tjF3ZpRzrFmBV6UjKdiSZkQUW",
    network: "Devnet Activo",
  },
  progress: {
    completedCredits: 168,
    totalCredits: 240,
    gpa: "9.48",
  },
  recentAccesses: [
    {
      id: "acc-1",
      place: "Biblioteca Central",
      time: "Hoy · 10:15 AM",
      category: "biblioteca",
      status: "Verificado",
    },
    {
      id: "acc-2",
      place: "Gimnasio Campus",
      time: "Hoy · 08:30 AM",
      category: "gimnasio",
      status: "Verificado",
    },
    {
      id: "acc-3",
      place: "Cafetería Campus (-20%)",
      time: "Ayer · 01:40 PM",
      category: "cafeteria",
      status: "Verificado",
    },
    {
      id: "acc-4",
      place: "Lab. Criptografía",
      time: "Ayer · 09:00 AM",
      category: "laboratorio",
      status: "Pendiente",
    },
  ],
  certificates: [
    {
      id: "demo-campus-id-2026",
      title: "Certificado de Estudiante Regular",
      issuer: "Universidad Tecnológica Nacional",
      issuedAt: "15 Ago 2026",
      txHash: "5VERv8NM…SZkQUW",
      pda: "7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU",
      status: "Verificado en Solana",
    },
    {
      id: "demo-constancia-inscripcion",
      title: "Constancia de Inscripción 2026-II",
      issuer: "Secretaría Académica",
      issuedAt: "18 Ago 2026",
      txHash: "3Kt8xNMv…ZkABC",
      pda: "9yKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgB12",
      status: "Verificado en Solana",
    },
    {
      id: "demo-hackathon-dev3pack",
      title: "1er Lugar · Hackathon Solana Campus",
      issuer: "Dev3pack & Facultad de Ingeniería",
      issuedAt: "12 Oct 2026",
      txHash: "2Mn9xNMv…ZkXYZ",
      pda: "4zKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgC34",
      status: "Verificado en Solana",
    },
  ],
  benefits: [
    {
      id: "ben-1",
      merchant: "Librería Campus",
      discount: "20% OFF",
      description: "En libros técnicos, cuadernos y material de estudio.",
      category: "Librerías",
    },
    {
      id: "ben-2",
      merchant: "Transporte Universitario",
      discount: "50% OFF",
      description: "Tarifa preferencial en rutas metropolitanas con QR.",
      category: "Transporte",
    },
    {
      id: "ben-3",
      merchant: "Cafetería Central",
      discount: "15% OFF",
      description: "Bebidas calientes y menú ejecutivo estudiantil.",
      category: "Restaurantes",
    },
    {
      id: "ben-4",
      merchant: "Gym Campus Fit",
      discount: "30% OFF",
      description: "Acceso ilimitado a zona de pesas y clases grupales.",
      category: "Gimnasios",
    },
  ],
  courses: [
    {
      code: "SIS-401",
      name: "Criptografía y Blockchain",
      semester: "2026-II",
      credits: 8,
      grade: "9.8",
      status: "En curso",
    },
    {
      code: "SIS-312",
      name: "Arquitectura de Software",
      semester: "2026-I",
      credits: 8,
      grade: "9.5",
      status: "Aprobada",
    },
    {
      code: "SIS-305",
      name: "Sistemas Distribuidos",
      semester: "2026-I",
      credits: 8,
      grade: "9.4",
      status: "Aprobada",
    },
    {
      code: "MAT-210",
      name: "Álgebra Lineal Aplicada",
      semester: "2025-II",
      credits: 6,
      grade: "9.2",
      status: "Aprobada",
    },
  ],
};

export function isValidInstitutionalEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  if (!normalized.includes("@")) return false;
  const domain = normalized.split("@")[1] ?? "";
  return (
    domain.endsWith(".edu") ||
    domain.includes(".edu.") ||
    domain === "uni.edu" ||
    domain === "unikard.edu"
  );
}
