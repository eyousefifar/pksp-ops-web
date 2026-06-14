import type { WorkflowCoarseStatus, WorkflowStep } from "@/domains/correspondence/workflow/model";

export const workflowCoarseStatusValues: WorkflowCoarseStatus[] = [
  "Draft",
  "Registered",
  "In Review",
  "Returned",
  "Approved",
  "Sent",
  "Archived",
  "Rejected",
  "Cancelled",
];

export const workflowCoarseStatusLabels: Record<WorkflowCoarseStatus, string> = {
  Draft: "پیش‌نویس",
  Registered: "ثبت شده",
  "In Review": "در حال بررسی",
  Returned: "برگشت داده شده",
  Approved: "تایید شده",
  Sent: "ارسال شده",
  Archived: "بایگانی شده",
  Rejected: "رد شده",
  Cancelled: "لغو شده",
};

export function coarseStatusForStep(step: WorkflowStep): WorkflowCoarseStatus {
  return step.coarseStatus;
}
