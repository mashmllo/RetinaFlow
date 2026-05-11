export const dashboardMetrics = [
  { label: "Pending cases", value: "12" },
  { label: "Under review", value: "5" },
  { label: "High suspicion", value: "3" },
  { label: "Urgent referrals", value: "2" },
  { label: "Avg review time", value: "18h" }
];

export const caseQueue = [
  {
    id: "C-0001",
    patientCode: "P-0001",
    status: "SUBMITTED",
    reviewer: "reviewer_01",
    aiSignal: "Pending"
  },
  {
    id: "C-0002",
    patientCode: "P-0002",
    status: "UNDER_REVIEW",
    reviewer: "reviewer_02",
    aiSignal: "Moderate Risk"
  },
  {
    id: "C-0003",
    patientCode: "P-0003",
    status: "GRADED",
    reviewer: "reviewer_01",
    aiSignal: "High Risk"
  }
];

export const reportFields = [
  ["Patient Code", "P-00042"],
  ["Case ID", "C-00042"],
  ["Screening Date", "2026-05-11"],
  ["Left Eye CDR", "0.42"],
  ["Right Eye CDR", "0.71"],
  ["Asymmetry Flag", "Yes"],
  ["Glaucoma Suspicion", "High"],
  ["Referral Urgency", "Urgent"],
  ["Reviewer Notes", "Enlarged optic cup in right eye. Specialist review recommended."],
  ["AI Suggestion", "High Risk (91%)"]
] as const;

export const auditEvents = [
  "2026-05-11T09:00:00 clinic_staff_01 created case C-0001",
  "2026-05-11T09:03:00 clinic_staff_01 uploaded left eye image",
  "2026-05-11T09:04:00 clinic_staff_01 uploaded right eye image",
  "2026-05-11T09:05:00 clinic_staff_01 submitted case",
  "2026-05-11T09:18:00 reviewer_01 graded case as High Suspicion",
  "2026-05-11T09:20:00 system assigned urgent referral"
];
