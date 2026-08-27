/**
 * The fixed cast the app starts from in mock mode.
 *
 * Every screen is reachable with these six accounts, so the UI is fully
 * playable without a backend. Credentials are in plaintext on purpose — this
 * is a demo fixture, not an auth system. Nothing here ships to a real backend;
 * when NEXT_PUBLIC_API_URL is set the REST client takes over and this file is
 * never read.
 */

import type { Gender, RiskLevel, Role, TreatmentStatus } from "../types";

export type SeedUser = {
  id: string;
  email: string;
  password: string;
  pin: string;
  role: Role;
  prefix: string;
  firstName: string;
  lastName: string;
  phone: string;
  idCard: string | null;
  address: string | null;
  gender: Gender;
  dateOfBirth: string;
  hospitalNumber: string | null;
  riskLevel: RiskLevel | null;
  onboardedAt: string | null;
  tbDiagnosed: boolean;
  treatmentStatus: TreatmentStatus | null;
  assignedDoctorId: string | null;
  assignedHospitalId: string | null;
  lastCheckinAt: string | null;
};

export type SeedDoctor = {
  id: string;
  email: string;
  password: string;
  prefix: string;
  firstName: string;
  lastName: string;
  specialty: string;
  hospitalId: string;
};

export type SeedHospital = {
  id: string;
  name: string;
  address: string;
  phone: string;
};

export type SeedAssessment = {
  id: string;
  userId: string;
  submittedAt: string;
  riskLevel: RiskLevel;
  score: number;
};

export const SEED_HOSPITAL: SeedHospital = {
  id: "hos_1",
  name: "โรงพยาบาลสันทราย",
  address: "191 หมู่ 1 ต.หนองหาร อ.สันทราย จ.เชียงใหม่ 50290",
  phone: "053353036",
};

export const SEED_DOCTORS: SeedDoctor[] = [
  {
    id: "doc_1",
    email: "somsak@huangjao.dev",
    password: "doctor1234",
    prefix: "นพ.",
    firstName: "สมศักดิ์",
    lastName: "ใจดี",
    specialty: "อายุรกรรมโรคปอด",
    hospitalId: SEED_HOSPITAL.id,
  },
  {
    id: "doc_2",
    email: "kanya@huangjao.dev",
    password: "doctor1234",
    prefix: "พญ.",
    firstName: "กัญญา",
    lastName: "แสงทอง",
    specialty: "เวชศาสตร์ครอบครัว",
    hospitalId: SEED_HOSPITAL.id,
  },
];

// Dates are relative to load time so the "last check-in" column never looks
// stale, no matter how long after seeding the demo is opened.
const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString();

export const SEED_USERS: SeedUser[] = [
  // 1 — a confirmed TB patient under active treatment. The only account with a
  // hospital number and an assigned doctor.
  {
    id: "usr_1",
    email: "manee@huangjao.dev",
    password: "user1234",
    pin: "111111",
    role: "patient",
    prefix: "ms",
    firstName: "มานี",
    lastName: "รักเรียน",
    phone: "0800000001",
    idCard: "1500100000001",
    address: "12/3 ถ.เชียงใหม่-พร้าว ต.หนองจ๊อม อ.สันทราย จ.เชียงใหม่",
    gender: "female",
    dateOfBirth: "1987-03-14",
    hospitalNumber: "68000001",
    riskLevel: "high",
    onboardedAt: daysAgo(90),
    tbDiagnosed: true,
    treatmentStatus: "active",
    assignedDoctorId: "doc_1",
    assignedHospitalId: SEED_HOSPITAL.id,
    lastCheckinAt: daysAgo(1),
  },
  // 2 — high-risk suspect. Sits in the hospital's high-risk pool, no doctor yet.
  {
    id: "usr_2",
    email: "chaiwat@huangjao.dev",
    password: "user1234",
    pin: "222222",
    role: "non_patient",
    prefix: "mr",
    firstName: "ชัยวัฒน์",
    lastName: "พงษ์ไพร",
    phone: "0800000002",
    idCard: "1500100000002",
    address: "45 หมู่ 4 ต.สันทรายหลวง อ.สันทราย จ.เชียงใหม่",
    gender: "male",
    dateOfBirth: "1979-11-02",
    hospitalNumber: null,
    riskLevel: "high",
    onboardedAt: daysAgo(30),
    tbDiagnosed: false,
    treatmentStatus: null,
    assignedDoctorId: null,
    assignedHospitalId: SEED_HOSPITAL.id,
    lastCheckinAt: daysAgo(3),
  },
  // 3 — talked to a doctor, awaiting test results. Keeps the "รอผลตรวจ"
  // dashboard card non-zero; drop `treatmentStatus` to start that card empty.
  {
    id: "usr_3",
    email: "pensri@huangjao.dev",
    password: "user1234",
    pin: "333333",
    role: "non_patient",
    prefix: "mrs",
    firstName: "เพ็ญศรี",
    lastName: "อินทรีย์",
    phone: "0800000003",
    idCard: "1500100000003",
    address: "88/2 หมู่ 7 ต.แม่แฝก อ.สันทราย จ.เชียงใหม่",
    gender: "female",
    dateOfBirth: "1968-06-25",
    hospitalNumber: null,
    riskLevel: "medium",
    onboardedAt: daysAgo(14),
    tbDiagnosed: false,
    treatmentStatus: "waiting_result",
    assignedDoctorId: null,
    assignedHospitalId: SEED_HOSPITAL.id,
    lastCheckinAt: daysAgo(7),
  },
  // 4 — screened clear. Not in any doctor-side list.
  {
    id: "usr_4",
    email: "anan@huangjao.dev",
    password: "user1234",
    pin: "444444",
    role: "non_patient",
    prefix: "mr",
    firstName: "อนันต์",
    lastName: "สุขสวัสดิ์",
    phone: "0800000004",
    idCard: "1500100000004",
    address: "9 หมู่ 2 ต.หนองหาร อ.สันทราย จ.เชียงใหม่",
    gender: "male",
    dateOfBirth: "1995-01-09",
    hospitalNumber: null,
    riskLevel: "low",
    onboardedAt: daysAgo(5),
    tbDiagnosed: false,
    treatmentStatus: null,
    assignedDoctorId: null,
    assignedHospitalId: null,
    lastCheckinAt: null,
  },
];

// One prior assessment each, matching the user's risk level, so the home
// screen's "latest result" card has content on first login. Scores sit inside
// the thresholds in src/lib/assessment/config.ts.
export const SEED_ASSESSMENTS: SeedAssessment[] = [
  { id: "asm_1", userId: "usr_1", submittedAt: daysAgo(89), riskLevel: "high", score: 9 },
  { id: "asm_2", userId: "usr_2", submittedAt: daysAgo(29), riskLevel: "high", score: 6 },
  { id: "asm_3", userId: "usr_3", submittedAt: daysAgo(13), riskLevel: "medium", score: 2 },
  { id: "asm_4", userId: "usr_4", submittedAt: daysAgo(5), riskLevel: "low", score: 0 },
];
