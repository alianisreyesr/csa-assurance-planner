import type { Assessment, AssuranceItem, AuditEntry, Review, Summary } from "./types";

let assessments: Assessment[] = [
  {
    id: 1,
    assessment_ref: "CSA-2026-001",
    title: "Electronic Batch Record e-Signature & Audit Trail Module",
    system_name: "eBR-Core-Demo",
    gamp_category: "Category 4 — Configured",
    intended_use: "Captures operator batch steps and Part 11-aligned approvals (synthetic).",
    risk_level: "high",
    status: "in_review",
    created_by: "qa.architect",
    created_at: "2026-11-08T10:15:00Z",
    consistency_notes: [],
  },
  {
    id: 2,
    assessment_ref: "CSA-2026-002",
    title: "Stability Chamber Temperature Dashboard",
    system_name: "EnvMon-Portal",
    gamp_category: "Category 3 — Non-configured",
    intended_use: "Read-only visualization of synthetic chamber telemetry.",
    risk_level: "low",
    status: "approved",
    created_by: "csv.analyst",
    created_at: "2026-11-12T14:00:00Z",
    consistency_notes: [],
  },
];

let items: AssuranceItem[] = [
  {
    id: 1,
    assessment_id: 1,
    requirement_ref: "REQ-EBR-101",
    function_name: "Dual Electronic Signature Verification",
    csa_class: "scripted",
    rationale: "High patient-safety / data-integrity impact requires scripted repeatable evidence.",
    test_strategy: "Execute scripted OQ test with invalid role, expired session, and valid dual sign-off.",
    created_at: "2026-11-08T10:30:00Z",
    consistency_notes: [],
  },
  {
    id: 2,
    assessment_id: 1,
    requirement_ref: "REQ-EBR-102",
    function_name: "Search & Filter Batch Queue",
    csa_class: "unscripted",
    rationale: "Read-only lookup supports workflow navigation without modifying GxP records.",
    test_strategy: "Ad-hoc exploratory session covering filter combinations and boundary inputs.",
    created_at: "2026-11-08T10:40:00Z",
    consistency_notes: [],
  },
  {
    id: 3,
    assessment_id: 2,
    requirement_ref: "REQ-ENV-010",
    function_name: "Export Daily PDF Snapshot",
    csa_class: "record",
    rationale: "Low-risk reporting feature relies on vendor qualification records.",
    test_strategy: "Verify generated snapshot headers and UTC timestamps.",
    created_at: "2026-11-12T14:20:00Z",
    consistency_notes: [],
  },
];

let reviews: Review[] = [
  {
    id: 1,
    assessment_id: 2,
    reviewer: "qa.lead",
    decision: "approve",
    comment: "Assurance rigor matches FDA CSA risk profile.",
    reviewed_at: "2026-11-13T09:00:00Z",
  },
];

let audit: AuditEntry[] = [
  { id: 1, assessment_id: 2, actor: "qa.lead", action: "review_recorded", detail: "Decision: approve", created_at: "2026-11-13T09:00:00Z" },
  { id: 2, assessment_id: 1, actor: "qa.architect", action: "item_added", detail: "REQ-EBR-101 (scripted)", created_at: "2026-11-08T10:30:00Z" },
];

export const demoApi = {
  health: async () => ({ status: "ok", data_boundary: "Synthetic static GitHub Pages demo" }),
  summary: async (): Promise<Summary> => ({
    total_assessments: assessments.length,
    high_risk_count: assessments.filter((a) => a.risk_level === "high").length,
    assurance_items: items.length,
    approved_reviews: reviews.filter((r) => r.decision === "approve").length,
    data_boundary: "Synthetic data only — static demo mode",
  }),
  listAssessments: async (status?: string) => (status ? assessments.filter((a) => a.status === status) : [...assessments]),
  getAssessment: async (id: number) => assessments.find((a) => a.id === id) ?? assessments[0],
  createAssessment: async (body: Record<string, string>, actor: string): Promise<Assessment> => {
    const id = assessments.length + 1;
    const item: Assessment = {
      id,
      assessment_ref: `CSA-2026-00${id}`,
      title: body.title ?? "Untitled assessment",
      system_name: body.system_name ?? "Demo-System",
      gamp_category: body.gamp_category ?? "Category 4 — Configured",
      intended_use: body.intended_use ?? "",
      risk_level: body.risk_level ?? "medium",
      status: "draft",
      created_by: actor || "demo.user",
      created_at: new Date().toISOString(),
      consistency_notes: [],
    };
    assessments = [item, ...assessments];
    audit = [{ id: audit.length + 1, assessment_id: id, actor, action: "assessment_created", detail: item.assessment_ref, created_at: item.created_at }, ...audit];
    return item;
  },
  listItems: async (id: number) => items.filter((i) => i.assessment_id === id),
  addItem: async (id: number, body: Record<string, string>, actor: string): Promise<AssuranceItem> => {
    const item: AssuranceItem = {
      id: items.length + 1,
      assessment_id: id,
      requirement_ref: body.requirement_ref ?? `REQ-${items.length + 1}`,
      function_name: body.function_name ?? "Function",
      csa_class: body.csa_class ?? "unscripted",
      rationale: body.rationale ?? "",
      test_strategy: body.test_strategy ?? "",
      created_at: new Date().toISOString(),
      consistency_notes: [],
    };
    items = [...items, item];
    audit = [{ id: audit.length + 1, assessment_id: id, actor, action: "item_added", detail: item.requirement_ref, created_at: item.created_at }, ...audit];
    return item;
  },
  listReviews: async (id: number) => reviews.filter((r) => r.assessment_id === id),
  addReview: async (id: number, body: Record<string, string>, actor: string): Promise<Review> => {
    const rev: Review = {
      id: reviews.length + 1,
      assessment_id: id,
      reviewer: body.reviewer || actor || "qa.lead",
      decision: body.decision ?? "approve",
      comment: body.comment ?? null,
      reviewed_at: new Date().toISOString(),
    };
    reviews = [...reviews, rev];
    assessments = assessments.map((a) => (a.id === id ? { ...a, status: rev.decision === "approve" ? "approved" : "needs_revision" } : a));
    audit = [{ id: audit.length + 1, assessment_id: id, actor, action: "review_recorded", detail: `Decision: ${rev.decision}`, created_at: rev.reviewed_at }, ...audit];
    return rev;
  },
  auditLog: async (assessmentId?: number) => (assessmentId ? audit.filter((a) => a.assessment_id === assessmentId) : [...audit]),
};
