export type ApplicationRole = "ADMIN" | "CLINIC_STAFF" | "CLINICIAN";

export type MedicalRank =
  | "MEDICAL_OFFICER"
  | "ASSOCIATE_CONSULTANT"
  | "CONSULTANT"
  | "SENIOR_CONSULTANT"
  | "HEAD_OF_DEPARTMENT";

export interface User {
  id: string;
  email: string;
  displayName: string;
  applicationRole: ApplicationRole;
  medicalRank: MedicalRank | null;
}

export interface LoginResponse {
  accessToken: string;
  expiresAt: string;
  user: User;
}

export interface Patient {
  id: string;
  patientCode: string;
  syntheticName: string;
  dateOfBirth: string | null;
  sex: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePatientRequest {
  syntheticName: string;
  dateOfBirth: string | null;
  sex: string | null;
  notes: string | null;
}

export interface CasePatientSummary {
  id: string;
  patientCode: string;
}

export interface ReviewerSummary {
  id: string;
  displayName: string;
  medicalRank: MedicalRank;
}

export interface ScreeningCase {
  id: string;
  caseCode: string;
  patient: CasePatientSummary;
  status: string;
  requiredSignoffRank: MedicalRank;
  currentReviewer: ReviewerSummary | null;
  version: number;
  submittedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface ApiErrorEnvelope {
  error: {
    code: string;
    message: string;
    fieldErrors: Array<{ field: string; message: string }>;
    correlationId: string;
    timestamp?: string;
  };
}
