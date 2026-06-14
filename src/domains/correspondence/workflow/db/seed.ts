import type { RowDataPacket } from "mysql2/promise";
import { workflowExecute, workflowRows } from "@/lib/workflow-db/client";

const templateId = "tpl-incoming-corporate-review";
const stepIds = {
  register: "step-register",
  managerReview: "step-manager-review",
  financeReview: "step-finance-review",
  finalApproval: "step-final-approval",
  signed: "step-signed",
  sent: "step-sent",
  archived: "step-archived",
  returned: "step-returned",
  rejected: "step-rejected",
  cancelled: "step-cancelled",
};

type SeedSummaryRow = RowDataPacket & {
  templates: number;
  steps: number;
  transitions: number;
};

export async function seedCorrespondenceWorkflowDefaults() {
  await workflowExecute(
    `INSERT INTO pksp_corr_workflow_templates
      (id, name, description, applies_to_letter_type, version, is_active)
      VALUES (?, ?, ?, 'Incoming', 1, 1)
      ON DUPLICATE KEY UPDATE
        description = VALUES(description),
        applies_to_letter_type = VALUES(applies_to_letter_type),
        is_active = 1`,
    [
      templateId,
      "Incoming external corporate review",
      "Default configurable workflow for externally received corporate letters.",
    ],
  );

  await upsertStep(stepIds.register, "register", "ثبت دبیرخانه", 10, "Registered", "role", "PKSP Correspondence User", 1, false, false);
  await upsertStep(stepIds.managerReview, "manager_review", "بررسی مدیر", 20, "In Review", "selected_user", null, 2, false, false);
  await upsertStep(stepIds.financeReview, "finance_review", "بررسی مالی", 30, "In Review", "role", "Accounts User", 2, false, false);
  await upsertStep(stepIds.finalApproval, "final_approval", "تایید نهایی", 40, "Approved", "role", "System Manager", 1, false, false);
  await upsertStep(stepIds.signed, "signed", "امضا شده", 50, "Approved", "none", null, null, false, true);
  await upsertStep(stepIds.sent, "sent", "ارسال شده", 60, "Sent", "none", null, null, false, false);
  await upsertStep(stepIds.archived, "archived", "بایگانی شده", 70, "Archived", "none", null, null, true, false);
  await upsertStep(stepIds.returned, "returned", "برگشت داده شده", 80, "Returned", "role", "PKSP Correspondence User", 1, false, false);
  await upsertStep(stepIds.rejected, "rejected", "رد شده", 90, "Rejected", "none", null, null, true, false);
  await upsertStep(stepIds.cancelled, "cancelled", "لغو شده", 100, "Cancelled", "none", null, null, true, false);

  await upsertTransition("tr-register-refer", stepIds.register, stepIds.managerReview, "refer_manager", "ارجاع برای بررسی مدیر", false, false, "selected_user", 10);
  await upsertTransition("tr-manager-finance", stepIds.managerReview, stepIds.financeReview, "approve_manager", "تایید و ارسال به مالی", false, false, "target_step_actor", 10);
  await upsertTransition("tr-finance-final", stepIds.financeReview, stepIds.finalApproval, "approve_finance", "تایید مالی", false, false, "target_step_actor", 10);
  await upsertTransition("tr-final-sign", stepIds.finalApproval, stepIds.signed, "sign", "امضا و تایید نهایی", true, true, "none", 10);
  await upsertTransition("tr-signed-send", stepIds.signed, stepIds.sent, "send", "ثبت ارسال", false, false, "none", 10);
  await upsertTransition("tr-sent-archive", stepIds.sent, stepIds.archived, "archive", "بایگانی", false, false, "none", 10);

  for (const [fromStepId, suffix] of [
    [stepIds.managerReview, "manager"],
    [stepIds.financeReview, "finance"],
    [stepIds.finalApproval, "final"],
  ] as const) {
    await upsertTransition(`tr-${suffix}-return`, fromStepId, stepIds.returned, "return", "برگشت برای اصلاح", true, false, "target_step_actor", 90);
    await upsertTransition(`tr-${suffix}-reject`, fromStepId, stepIds.rejected, "reject", "رد نامه", true, false, "none", 100);
  }

  await upsertTransition("tr-return-refer", stepIds.returned, stepIds.managerReview, "refer_manager", "ارجاع مجدد به مدیر", false, false, "selected_user", 10);
  await upsertInputField("input-finance-details", "tr-finance-final", "finance_details", "توضیحات مالی", "textarea", true, 10);
  await upsertInputField("input-send-reference", "tr-signed-send", "delivery_reference", "شماره/روش ارسال", "text", false, 10);

  await workflowExecute(
    `INSERT INTO pksp_corr_letterheads
      (id, name, title_fa, header_html, footer_html, is_default, active)
      VALUES (?, ?, ?, ?, ?, 1, 1)
      ON DUPLICATE KEY UPDATE
        title_fa = VALUES(title_fa),
        header_html = VALUES(header_html),
        footer_html = VALUES(footer_html),
        is_default = 1,
        active = 1`,
    [
      "letterhead-default-pksp",
      "PKSP Default Letterhead",
      "سربرگ پیش‌فرض PKSP",
      '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #d6d3d1;padding-bottom:12px"><strong>PKSP</strong><span>سامانه مکاتبات رسمی</span></div>',
      '<div style="border-top:1px solid #d6d3d1;padding-top:8px;font-size:11px;color:#666">این نامه از سامانه عملیاتی PKSP چاپ شده است.</div>',
    ],
  );

  const [summary] = await workflowRows<SeedSummaryRow>(
    `SELECT
      (SELECT COUNT(*) FROM pksp_corr_workflow_templates) AS templates,
      (SELECT COUNT(*) FROM pksp_corr_workflow_steps) AS steps,
      (SELECT COUNT(*) FROM pksp_corr_workflow_transitions) AS transitions`,
  );

  return summary ?? { templates: 0, steps: 0, transitions: 0 };
}

async function upsertStep(
  id: string,
  code: string,
  labelFa: string,
  orderIndex: number,
  coarseStatus: string,
  actorType: string,
  actorValue: string | null,
  dueDays: number | null,
  isTerminal: boolean,
  requiresSignature: boolean,
) {
  await workflowExecute(
    `INSERT INTO pksp_corr_workflow_steps
      (id, template_id, code, label_fa, order_index, coarse_status, actor_type, actor_value, due_days, is_terminal, requires_signature)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        label_fa = VALUES(label_fa),
        order_index = VALUES(order_index),
        coarse_status = VALUES(coarse_status),
        actor_type = VALUES(actor_type),
        actor_value = VALUES(actor_value),
        due_days = VALUES(due_days),
        is_terminal = VALUES(is_terminal),
        requires_signature = VALUES(requires_signature)`,
    [id, templateId, code, labelFa, orderIndex, coarseStatus, actorType, actorValue, dueDays, isTerminal ? 1 : 0, requiresSignature ? 1 : 0],
  );
}

async function upsertTransition(
  id: string,
  fromStepId: string,
  toStepId: string,
  actionCode: string,
  labelFa: string,
  requiresReason: boolean,
  requiresSignature: boolean,
  assignmentMode: string,
  sortOrder: number,
) {
  await workflowExecute(
    `INSERT INTO pksp_corr_workflow_transitions
      (id, template_id, from_step_id, to_step_id, action_code, label_fa, requires_reason, requires_signature, assignment_mode, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        label_fa = VALUES(label_fa),
        requires_reason = VALUES(requires_reason),
        requires_signature = VALUES(requires_signature),
        assignment_mode = VALUES(assignment_mode),
        sort_order = VALUES(sort_order)`,
    [id, templateId, fromStepId, toStepId, actionCode, labelFa, requiresReason ? 1 : 0, requiresSignature ? 1 : 0, assignmentMode, sortOrder],
  );
}

async function upsertInputField(
  id: string,
  transitionId: string,
  fieldName: string,
  labelFa: string,
  fieldType: string,
  required: boolean,
  sortOrder: number,
) {
  await workflowExecute(
    `INSERT INTO pksp_corr_workflow_input_fields
      (id, transition_id, field_name, label_fa, field_type, required, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        label_fa = VALUES(label_fa),
        field_type = VALUES(field_type),
        required = VALUES(required),
        sort_order = VALUES(sort_order)`,
    [id, transitionId, fieldName, labelFa, fieldType, required ? 1 : 0, sortOrder],
  );
}
