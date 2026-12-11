import type { ProjectStatus } from "@prisma/client";

/** Allowed project status transitions. Everything else is rejected on the server. */
export const TRANSITIONS: Record<ProjectStatus, ProjectStatus[]> = {
  SUBMITTED: ["UNDER_REVIEW", "CANCELLED"],
  UNDER_REVIEW: ["APPROVED", "CANCELLED"],
  APPROVED: ["FREELANCER_ASSIGNED", "CANCELLED"],
  FREELANCER_ASSIGNED: ["IN_PROGRESS", "APPROVED", "CANCELLED"],
  IN_PROGRESS: ["PENDING_REVIEW", "CANCELLED"],
  PENDING_REVIEW: ["COMPLETED", "IN_PROGRESS"],
  COMPLETED: [],
  CANCELLED: [],
};

export const canMove = (from: ProjectStatus, to: ProjectStatus) => TRANSITIONS[from].includes(to);

export const STATUS_LABEL: Record<ProjectStatus, string> = {
  SUBMITTED: "Submitted", UNDER_REVIEW: "Under review", APPROVED: "Approved",
  FREELANCER_ASSIGNED: "Freelancer assigned", IN_PROGRESS: "In progress",
  PENDING_REVIEW: "Pending review", COMPLETED: "Completed", CANCELLED: "Cancelled",
};
