// Domain types for the Hospital Procurement Dashboard.
// Shapes match the eventual API payloads so swapping mock hooks for real
// fetches requires no UI changes.

export type ID = string;

export type MasterCategory =
  | "phase"
  | "team_setup"
  | "bottleneck_flag"
  | "deliverable_type";

export interface MasterParameter {
  id: ID;
  category: MasterCategory;
  code: string; // stable key, e.g. "delivery"
  label: string; // display label
  active: boolean;
}

export interface MasterDeliverableStatus {
  id: ID;
  code: string;
  label: string;
  percent: number; // 0-100
  tone:
    | "not-started"
    | "in-progress"
    | "submitted"
    | "approved"
    | "blocked";
  active: boolean;
}

export interface Project {
  id: ID;
  code: string;
  hospitalName: string;
  location: string;
  projectManager: string;
  phaseId: ID;
  teamSetupId: ID;
  startDate: string; // ISO
  targetGoLive: string; // ISO
  stakeholders: string;
}

export interface ProjectDeliverable {
  id: ID;
  projectId: ID;
  typeId: ID;
  description: string;
  pic: string;
  date: string; // ISO
  statusId: ID;
}

export interface ProjectBottleneck {
  id: ID;
  projectId: ID;
  description: string;
  waitingOn: string;
  waitingSince: string; // ISO
  actionPlan: string;
  pic: string;
  flagId: ID;
}

export interface ProjectWeeklyUpdate {
  id: ID;
  projectId: ID;
  weekOf: string; // ISO (Monday)
  highlight: string;
  detail: string;
  nextAction: string;
  risk?: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: "admin" | "user";
  created_at: string;
}
