import type {
  MasterDeliverableStatus,
  MasterParameter,
  Project,
  ProjectBottleneck,
  ProjectDeliverable,
  ProjectWeeklyUpdate,
} from "./types";

// Date helpers for relative seed data
const today = new Date();
const daysAgo = (n: number) => {
  const d = new Date(today);
  d.setDate(d.getDate() - n);
  return d.toISOString();
};
const daysAhead = (n: number) => daysAgo(-n);

export const seedMasterParameters: MasterParameter[] = [
  // Procurement phases
  { id: "ph-1", category: "phase", code: "planning", label: "Planning", active: true },
  { id: "ph-2", category: "phase", code: "tendering", label: "Tendering", active: true },
  { id: "ph-3", category: "phase", code: "awarded", label: "Awarded", active: true },
  { id: "ph-4", category: "phase", code: "delivery", label: "Delivery", active: true },
  { id: "ph-5", category: "phase", code: "commissioning", label: "Commissioning", active: true },
  { id: "ph-6", category: "phase", code: "closed", label: "Closed", active: true },
  // Team setups
  { id: "ts-1", category: "team_setup", code: "internal", label: "Internal Team", active: true },
  { id: "ts-2", category: "team_setup", code: "consultant_led", label: "Consultant-led", active: true },
  { id: "ts-3", category: "team_setup", code: "joint", label: "Joint Task Force", active: true },
  // Bottleneck flags
  { id: "bf-1", category: "bottleneck_flag", code: "vendor", label: "Vendor", active: true },
  { id: "bf-2", category: "bottleneck_flag", code: "internal", label: "Internal Approval", active: true },
  { id: "bf-3", category: "bottleneck_flag", code: "regulatory", label: "Regulatory", active: true },
  { id: "bf-4", category: "bottleneck_flag", code: "budget", label: "Budget", active: true },
  // Deliverable types
  { id: "dt-1", category: "deliverable_type", code: "spec", label: "Technical Specification", active: true },
  { id: "dt-2", category: "deliverable_type", code: "tender_doc", label: "Tender Document", active: true },
  { id: "dt-3", category: "deliverable_type", code: "contract", label: "Contract", active: true },
  { id: "dt-4", category: "deliverable_type", code: "delivery_note", label: "Delivery Note", active: true },
  { id: "dt-5", category: "deliverable_type", code: "training", label: "Training Plan", active: true },
];

export const seedDeliverableStatuses: MasterDeliverableStatus[] = [
  { id: "ds-1", code: "not_started", label: "Not Started", percent: 0, tone: "not-started", active: true },
  { id: "ds-2", code: "in_progress", label: "In Progress", percent: 40, tone: "in-progress", active: true },
  { id: "ds-3", code: "submitted", label: "Submitted for Review", percent: 70, tone: "submitted", active: true },
  { id: "ds-4", code: "approved", label: "Approved", percent: 100, tone: "approved", active: true },
  { id: "ds-5", code: "blocked", label: "Blocked", percent: 25, tone: "blocked", active: true },
];

export const seedProjects: Project[] = [
  {
    id: "p-1",
    code: "HSP-2026-001",
    hospitalName: "St. Catherine General Hospital",
    location: "Jakarta, ID",
    projectManager: "Andi Pratama",
    phaseId: "ph-4",
    teamSetupId: "ts-2",
    startDate: daysAgo(120),
    targetGoLive: daysAhead(45),
    stakeholders: "Dr. Lestari (Director), Procurement Board, Ministry of Health",
  },
  {
    id: "p-2",
    code: "HSP-2026-002",
    hospitalName: "Mercy Regional Medical Center",
    location: "Surabaya, ID",
    projectManager: "Siti Rahayu",
    phaseId: "ph-2",
    teamSetupId: "ts-1",
    startDate: daysAgo(60),
    targetGoLive: daysAhead(180),
    stakeholders: "CEO, CFO, Head of Surgery",
  },
  {
    id: "p-3",
    code: "HSP-2026-003",
    hospitalName: "North Coast Children's Hospital",
    location: "Medan, ID",
    projectManager: "Budi Santoso",
    phaseId: "ph-5",
    teamSetupId: "ts-3",
    startDate: daysAgo(220),
    targetGoLive: daysAhead(15),
    stakeholders: "Pediatrics Lead, Biomedical Engineering",
  },
  {
    id: "p-4",
    code: "HSP-2026-004",
    hospitalName: "Eastern Wing Cardiac Institute",
    location: "Bali, ID",
    projectManager: "Maya Wijaya",
    phaseId: "ph-1",
    teamSetupId: "ts-1",
    startDate: daysAgo(20),
    targetGoLive: daysAhead(300),
    stakeholders: "Cardiology Dept, Board",
  },
  {
    id: "p-5",
    code: "HSP-2026-005",
    hospitalName: "Riverside Oncology Center",
    location: "Bandung, ID",
    projectManager: "Rian Hidayat",
    phaseId: "ph-3",
    teamSetupId: "ts-2",
    startDate: daysAgo(95),
    targetGoLive: daysAhead(120),
    stakeholders: "Oncology Lead, Vendor Consortium",
  },
  {
    id: "p-6",
    code: "HSP-2025-099",
    hospitalName: "Harborview Community Hospital",
    location: "Makassar, ID",
    projectManager: "Dewi Anggraini",
    phaseId: "ph-6",
    teamSetupId: "ts-1",
    startDate: daysAgo(400),
    targetGoLive: daysAgo(30),
    stakeholders: "All departments handed over",
  },
];

export const seedDeliverables: ProjectDeliverable[] = [
  { id: "d-1", projectId: "p-1", typeId: "dt-3", description: "Vendor master service agreement", pic: "Andi Pratama", date: daysAgo(40), statusId: "ds-4" },
  { id: "d-2", projectId: "p-1", typeId: "dt-4", description: "Phase 1 equipment delivery — 12 ICU beds", pic: "Logistics Team", date: daysAhead(7), statusId: "ds-2" },
  { id: "d-3", projectId: "p-1", typeId: "dt-5", description: "Clinical staff training program", pic: "Dr. Lestari", date: daysAhead(30), statusId: "ds-1" },
  { id: "d-4", projectId: "p-1", typeId: "dt-1", description: "Imaging suite technical spec", pic: "Biomedical Eng.", date: daysAgo(2), statusId: "ds-5" },
  { id: "d-5", projectId: "p-2", typeId: "dt-2", description: "Surgical robot RFP package", pic: "Siti Rahayu", date: daysAhead(14), statusId: "ds-3" },
  { id: "d-6", projectId: "p-2", typeId: "dt-1", description: "Operating theatre layout spec", pic: "Architect", date: daysAgo(5), statusId: "ds-4" },
  { id: "d-7", projectId: "p-3", typeId: "dt-4", description: "Pediatric MRI commissioning", pic: "Budi Santoso", date: daysAhead(10), statusId: "ds-2" },
  { id: "d-8", projectId: "p-3", typeId: "dt-5", description: "Radiographer certification", pic: "HR & Training", date: daysAhead(20), statusId: "ds-1" },
  { id: "d-9", projectId: "p-5", typeId: "dt-3", description: "Linear accelerator service contract", pic: "Rian Hidayat", date: daysAhead(2), statusId: "ds-3" },
];

export const seedBottlenecks: ProjectBottleneck[] = [
  { id: "b-1", projectId: "p-1", description: "Awaiting customs clearance for ICU monitors", waitingOn: "Customs broker", waitingSince: daysAgo(18), actionPlan: "Escalate via consulate contact, daily follow-up", pic: "Logistics Team", flagId: "bf-1" },
  { id: "b-2", projectId: "p-1", description: "Imaging suite floor plan revision approval", waitingOn: "Hospital board", waitingSince: daysAgo(11), actionPlan: "Schedule extraordinary board session", pic: "Andi Pratama", flagId: "bf-2" },
  { id: "b-3", projectId: "p-1", description: "Final invoice review for Phase 1", waitingOn: "Finance", waitingSince: daysAgo(4), actionPlan: "Pending finance review meeting Friday", pic: "CFO Office", flagId: "bf-4" },
  { id: "b-4", projectId: "p-2", description: "Regulatory clearance for imported robot", waitingOn: "MoH BPFK", waitingSince: daysAgo(22), actionPlan: "Submit supplementary documentation", pic: "Compliance", flagId: "bf-3" },
  { id: "b-5", projectId: "p-3", description: "Vendor delay on shielding installation", waitingOn: "Construction vendor", waitingSince: daysAgo(9), actionPlan: "Vendor on site Monday, penalty clause invoked", pic: "Budi Santoso", flagId: "bf-1" },
  { id: "b-6", projectId: "p-5", description: "Budget reallocation for service contract", waitingOn: "Finance committee", waitingSince: daysAgo(3), actionPlan: "Pending committee meeting next week", pic: "Rian Hidayat", flagId: "bf-4" },
];

export const seedWeeklyUpdates: ProjectWeeklyUpdate[] = [
  { id: "u-1", projectId: "p-1", weekOf: daysAgo(2), highlight: "Phase 1 ICU delivery cleared customs", detail: "All 12 monitoring units passed inspection. Installation crew scheduled for next week.", nextAction: "Confirm install slot with biomedical engineering", risk: "Training timeline tightens by 5 days" },
  { id: "u-2", projectId: "p-1", weekOf: daysAgo(9), highlight: "Imaging suite floor plan in final review", detail: "Architect submitted v3 with revised radiation shielding zoning. Awaiting board sign-off.", nextAction: "Schedule extraordinary board session" },
  { id: "u-3", projectId: "p-1", weekOf: daysAgo(16), highlight: "Vendor MSA executed", detail: "Master service agreement signed with all three Tier-1 vendors. Service SLAs locked at 99.5%.", nextAction: "Kick off equipment procurement workstream" },
  { id: "u-4", projectId: "p-2", weekOf: daysAgo(3), highlight: "RFP package out to 5 vendors", detail: "Surgical robot RFP issued. Q&A window closes in 10 days, bids due 21 days.", nextAction: "Prepare technical evaluation matrix" },
  { id: "u-5", projectId: "p-3", weekOf: daysAgo(1), highlight: "Pediatric MRI passed acceptance test", detail: "Calibration complete. Awaiting final radiation shielding sign-off before clinical use.", nextAction: "Vendor handover ceremony", risk: "Shielding vendor delay could push go-live by 2 weeks" },
];
