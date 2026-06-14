import "server-only";
import { randomUUID } from "node:crypto";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import {
  workflowExecute,
  workflowRows,
  withWorkflowTransaction,
  type WorkflowDbExecutor,
} from "@/lib/workflow-db/client";
import { signatureBufferToDataUrl, type ValidatedSignature } from "@/domains/correspondence/workflow/signature";
import type {
  LetterWorkflowState,
  LetterheadTemplate,
  WorkflowAssignment,
  WorkflowCoarseStatus,
  WorkflowCondition,
  WorkflowDefinition,
  WorkflowEvent,
  WorkflowInputField,
  WorkflowInstance,
  WorkflowStep,
  WorkflowTemplateSummary,
  WorkflowTransition,
} from "@/domains/correspondence/workflow/model";
import type { CorrespondenceLetter } from "@/domains/correspondence/model";

type TemplateRow = RowDataPacket & {
  id: string;
  name: string;
  description: string | null;
  applies_to_letter_type: CorrespondenceLetter["letter_type"];
  version: number;
  is_active: number;
  step_count?: number;
  transition_count?: number;
  updated_at: string;
};

type StepRow = RowDataPacket & {
  id: string;
  template_id: string;
  code: string;
  label_fa: string;
  order_index: number;
  coarse_status: WorkflowCoarseStatus;
  actor_type: WorkflowStep["actorType"];
  actor_value: string | null;
  due_days: number | null;
  is_terminal: number;
  requires_signature: number;
};

type TransitionRow = RowDataPacket & {
  id: string;
  template_id: string;
  from_step_id: string;
  to_step_id: string;
  action_code: string;
  label_fa: string;
  requires_reason: number;
  requires_signature: number;
  assignment_mode: WorkflowTransition["assignmentMode"];
  sort_order: number;
};

type ConditionRow = RowDataPacket & {
  id: string;
  transition_id: string;
  field_name: string;
  operator: WorkflowCondition["operator"];
  value_text: string | null;
  priority: number;
  enabled: number;
};

type InputFieldRow = RowDataPacket & {
  id: string;
  transition_id: string;
  field_name: string;
  label_fa: string;
  field_type: WorkflowInputField["fieldType"];
  required: number;
  options_json: string | string[] | null;
  sort_order: number;
};

type InstanceRow = RowDataPacket & {
  id: string;
  letter_name: string;
  template_id: string;
  template_version: number;
  current_step_id: string;
  current_owner_user: string | null;
  current_owner_role: string | null;
  current_owner_department: string | null;
  coarse_status: WorkflowCoarseStatus;
  started_by: string;
  started_at: string;
  updated_at: string;
  completed_at: string | null;
};

type AssignmentRow = RowDataPacket & {
  id: string;
  instance_id: string;
  step_id: string;
  assigned_to_user: string | null;
  assigned_to_role: string | null;
  assigned_to_department: string | null;
  status: WorkflowAssignment["status"];
  due_at: string | null;
  opened_at: string;
  closed_at: string | null;
};

type EventRow = RowDataPacket & {
  id: string;
  instance_id: string;
  letter_name: string;
  event_type: WorkflowEvent["eventType"];
  action_code: string | null;
  from_step_id: string | null;
  to_step_id: string | null;
  actor_user: string;
  actor_name: string;
  actor_roles_json: string | string[] | null;
  reason: string | null;
  details_json: string | Record<string, string> | null;
  created_at: string;
};

type SignatureRow = RowDataPacket & {
  id: string;
  instance_id: string;
  event_id: string;
  letter_name: string;
  actor_user: string;
  actor_name: string;
  signature_png: Buffer;
  signature_sha256: string;
  size_bytes: number;
  reason: string | null;
  signed_at: string;
};

type LetterheadRow = RowDataPacket & {
  id: string;
  name: string;
  title_fa: string;
  header_html: string;
  footer_html: string;
  is_default: number;
  active: number;
  updated_at: string;
};

export async function listWorkflowTemplates() {
  const rows = await workflowRows<TemplateRow>(
    `SELECT t.*,
      COUNT(DISTINCT s.id) AS step_count,
      COUNT(DISTINCT tr.id) AS transition_count
    FROM pksp_corr_workflow_templates t
    LEFT JOIN pksp_corr_workflow_steps s ON s.template_id = t.id
    LEFT JOIN pksp_corr_workflow_transitions tr ON tr.template_id = t.id
    GROUP BY t.id
    ORDER BY t.is_active DESC, t.updated_at DESC`,
  );
  return rows.map(mapTemplateSummary);
}

export async function listActiveWorkflowTemplates(letterType?: CorrespondenceLetter["letter_type"]) {
  const rows = await workflowRows<TemplateRow>(
    `SELECT t.*,
      COUNT(DISTINCT s.id) AS step_count,
      COUNT(DISTINCT tr.id) AS transition_count
    FROM pksp_corr_workflow_templates t
    LEFT JOIN pksp_corr_workflow_steps s ON s.template_id = t.id
    LEFT JOIN pksp_corr_workflow_transitions tr ON tr.template_id = t.id
    WHERE t.is_active = 1 AND (? IS NULL OR t.applies_to_letter_type = ?)
    GROUP BY t.id
    ORDER BY t.updated_at DESC`,
    [letterType ?? null, letterType ?? null],
  );
  return rows.map(mapTemplateSummary);
}

export async function getWorkflowDefinition(templateId: string, executor?: WorkflowDbExecutor): Promise<WorkflowDefinition | null> {
  const [templateRow] = await workflowRows<TemplateRow>(
    `SELECT t.*,
      (SELECT COUNT(*) FROM pksp_corr_workflow_steps WHERE template_id = t.id) AS step_count,
      (SELECT COUNT(*) FROM pksp_corr_workflow_transitions WHERE template_id = t.id) AS transition_count
    FROM pksp_corr_workflow_templates t
    WHERE t.id = ?`,
    [templateId],
    executor,
  );

  if (!templateRow) {
    return null;
  }

  const steps = (await workflowRows<StepRow>(
    "SELECT * FROM pksp_corr_workflow_steps WHERE template_id = ? ORDER BY order_index ASC",
    [templateId],
    executor,
  )).map(mapStep);

  const transitions = (await workflowRows<TransitionRow>(
    "SELECT * FROM pksp_corr_workflow_transitions WHERE template_id = ? ORDER BY sort_order ASC",
    [templateId],
    executor,
  )).map(mapTransition);

  const transitionIds = transitions.map((transition) => transition.id);
  const conditions =
    transitionIds.length === 0
      ? []
      : (await workflowRows<ConditionRow>(
          `SELECT * FROM pksp_corr_workflow_conditions
           WHERE transition_id IN (${transitionIds.map(() => "?").join(",")})
           ORDER BY priority ASC`,
          transitionIds,
          executor,
        )).map(mapCondition);
  const inputFields =
    transitionIds.length === 0
      ? []
      : (await workflowRows<InputFieldRow>(
          `SELECT * FROM pksp_corr_workflow_input_fields
           WHERE transition_id IN (${transitionIds.map(() => "?").join(",")})
           ORDER BY sort_order ASC`,
          transitionIds,
          executor,
        )).map(mapInputField);

  return {
    template: mapTemplateSummary(templateRow),
    steps,
    transitions: transitions.map((transition) => ({
      ...transition,
      conditions: conditions.filter((condition) => condition.transitionId === transition.id),
      inputFields: inputFields.filter((field) => field.transitionId === transition.id),
    })),
  };
}

export async function upsertWorkflowTemplate(input: {
  id?: string;
  name: string;
  description?: string;
  appliesToLetterType: CorrespondenceLetter["letter_type"];
  version: number;
  isActive: boolean;
}) {
  const id = input.id || randomUUID();
  await workflowExecute(
    `INSERT INTO pksp_corr_workflow_templates
      (id, name, description, applies_to_letter_type, version, is_active)
      VALUES (?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        name = VALUES(name),
        description = VALUES(description),
        applies_to_letter_type = VALUES(applies_to_letter_type),
        version = VALUES(version),
        is_active = VALUES(is_active)`,
    [id, input.name, input.description || null, input.appliesToLetterType, input.version, input.isActive ? 1 : 0],
  );
  return id;
}

export async function upsertWorkflowStep(input: Omit<WorkflowStep, "id"> & { id?: string }) {
  const id = input.id || randomUUID();
  await workflowExecute(
    `INSERT INTO pksp_corr_workflow_steps
      (id, template_id, code, label_fa, order_index, coarse_status, actor_type, actor_value, due_days, is_terminal, requires_signature)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        code = VALUES(code),
        label_fa = VALUES(label_fa),
        order_index = VALUES(order_index),
        coarse_status = VALUES(coarse_status),
        actor_type = VALUES(actor_type),
        actor_value = VALUES(actor_value),
        due_days = VALUES(due_days),
        is_terminal = VALUES(is_terminal),
        requires_signature = VALUES(requires_signature)`,
    [
      id,
      input.templateId,
      input.code,
      input.labelFa,
      input.orderIndex,
      input.coarseStatus,
      input.actorType,
      input.actorValue || null,
      input.dueDays,
      input.isTerminal ? 1 : 0,
      input.requiresSignature ? 1 : 0,
    ],
  );
  return id;
}

export async function upsertWorkflowTransition(input: Omit<WorkflowTransition, "id" | "conditions" | "inputFields"> & { id?: string }) {
  const id = input.id || randomUUID();
  await workflowExecute(
    `INSERT INTO pksp_corr_workflow_transitions
      (id, template_id, from_step_id, to_step_id, action_code, label_fa, requires_reason, requires_signature, assignment_mode, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        from_step_id = VALUES(from_step_id),
        to_step_id = VALUES(to_step_id),
        action_code = VALUES(action_code),
        label_fa = VALUES(label_fa),
        requires_reason = VALUES(requires_reason),
        requires_signature = VALUES(requires_signature),
        assignment_mode = VALUES(assignment_mode),
        sort_order = VALUES(sort_order)`,
    [
      id,
      input.templateId,
      input.fromStepId,
      input.toStepId,
      input.actionCode,
      input.labelFa,
      input.requiresReason ? 1 : 0,
      input.requiresSignature ? 1 : 0,
      input.assignmentMode,
      input.sortOrder,
    ],
  );
  return id;
}

export async function upsertWorkflowCondition(input: Omit<WorkflowCondition, "id"> & { id?: string }) {
  const id = input.id || randomUUID();
  await workflowExecute(
    `INSERT INTO pksp_corr_workflow_conditions
      (id, transition_id, field_name, operator, value_text, priority, enabled)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        field_name = VALUES(field_name),
        operator = VALUES(operator),
        value_text = VALUES(value_text),
        priority = VALUES(priority),
        enabled = VALUES(enabled)`,
    [id, input.transitionId, input.fieldName, input.operator, input.valueText || null, input.priority, input.enabled ? 1 : 0],
  );
  return id;
}

export async function upsertWorkflowInputField(input: Omit<WorkflowInputField, "id" | "options"> & { id?: string; options?: string[] }) {
  const id = input.id || randomUUID();
  await workflowExecute(
    `INSERT INTO pksp_corr_workflow_input_fields
      (id, transition_id, field_name, label_fa, field_type, required, options_json, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        field_name = VALUES(field_name),
        label_fa = VALUES(label_fa),
        field_type = VALUES(field_type),
        required = VALUES(required),
        options_json = VALUES(options_json),
        sort_order = VALUES(sort_order)`,
    [
      id,
      input.transitionId,
      input.fieldName,
      input.labelFa,
      input.fieldType,
      input.required ? 1 : 0,
      JSON.stringify(input.options ?? []),
      input.sortOrder,
    ],
  );
  return id;
}

export async function activateWorkflowTemplate(templateId: string) {
  await workflowExecute("UPDATE pksp_corr_workflow_templates SET is_active = 1 WHERE id = ?", [templateId]);
}

export async function listLetterheads() {
  const rows = await workflowRows<LetterheadRow>("SELECT * FROM pksp_corr_letterheads ORDER BY is_default DESC, updated_at DESC");
  return rows.map(mapLetterhead);
}

export async function getDefaultLetterhead() {
  const [row] = await workflowRows<LetterheadRow>(
    "SELECT * FROM pksp_corr_letterheads WHERE active = 1 ORDER BY is_default DESC, updated_at DESC LIMIT 1",
  );
  return row ? mapLetterhead(row) : null;
}

export async function upsertLetterhead(input: Omit<LetterheadTemplate, "id" | "updatedAt"> & { id?: string }) {
  const id = input.id || randomUUID();
  await withWorkflowTransaction(async (connection) => {
    if (input.isDefault) {
      await connection.execute<ResultSetHeader>("UPDATE pksp_corr_letterheads SET is_default = 0 WHERE id <> ?", [id]);
    }
    await connection.execute<ResultSetHeader>(
      `INSERT INTO pksp_corr_letterheads
        (id, name, title_fa, header_html, footer_html, is_default, active)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          name = VALUES(name),
          title_fa = VALUES(title_fa),
          header_html = VALUES(header_html),
          footer_html = VALUES(footer_html),
          is_default = VALUES(is_default),
          active = VALUES(active)`,
      [id, input.name, input.titleFa, input.headerHtml, input.footerHtml, input.isDefault ? 1 : 0, input.active ? 1 : 0],
    );
  });
  return id;
}

export async function getLetterWorkflowState(letterName: string): Promise<LetterWorkflowState | null> {
  const [instanceRow] = await workflowRows<InstanceRow>("SELECT * FROM pksp_corr_workflow_instances WHERE letter_name = ?", [letterName]);
  if (!instanceRow) {
    return null;
  }

  const definition = await getWorkflowDefinition(instanceRow.template_id);
  if (!definition) {
    return null;
  }

  const instance = mapInstance(instanceRow);
  const currentStep = definition.steps.find((step) => step.id === instance.currentStepId);
  if (!currentStep) {
    return null;
  }

  const [assignmentRow] = await workflowRows<AssignmentRow>(
    "SELECT * FROM pksp_corr_workflow_assignments WHERE instance_id = ? AND status = 'open' ORDER BY opened_at DESC LIMIT 1",
    [instance.id],
  );
  const events = (await workflowRows<EventRow>(
    "SELECT * FROM pksp_corr_workflow_events WHERE instance_id = ? ORDER BY created_at DESC",
    [instance.id],
  )).map(mapEvent);
  const signatures = (await workflowRows<SignatureRow>(
    "SELECT * FROM pksp_corr_workflow_signatures WHERE instance_id = ? ORDER BY signed_at DESC",
    [instance.id],
  )).map(mapSignature);

  return {
    definition,
    instance,
    currentStep,
    currentAssignment: assignmentRow ? mapAssignment(assignmentRow) : null,
    events,
    signatures,
  };
}

export async function startLetterWorkflow(input: {
  letterName: string;
  templateId: string;
  actorUser: string;
  actorName: string;
  actorRoles: string[];
}) {
  return withWorkflowTransaction(async (connection) => {
    const existing = await getLetterWorkflowState(input.letterName);
    if (existing) {
      return existing;
    }

    const definition = await getWorkflowDefinition(input.templateId, connection);
    if (!definition) {
      throw new Error("قالب workflow پیدا نشد.");
    }
    const firstStep = definition.steps[0];
    if (!firstStep) {
      throw new Error("قالب workflow مرحله‌ای ندارد.");
    }

    const instanceId = randomUUID();
    const assignment = resolveInitialAssignment(firstStep, input.actorUser);

    await connection.execute<ResultSetHeader>(
      `INSERT INTO pksp_corr_workflow_instances
        (id, letter_name, template_id, template_version, current_step_id, current_owner_user, current_owner_role, current_owner_department, coarse_status, started_by)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        instanceId,
        input.letterName,
        definition.template.id,
        definition.template.version,
        firstStep.id,
        assignment.user,
        assignment.role,
        assignment.department,
        firstStep.coarseStatus,
        input.actorUser,
      ],
    );

    await createAssignment(connection, {
      instanceId,
      step: firstStep,
      user: assignment.user,
      role: assignment.role,
      department: assignment.department,
    });
    await createWorkflowEvent(connection, {
      instanceId,
      letterName: input.letterName,
      eventType: "started",
      actionCode: "start",
      fromStepId: null,
      toStepId: firstStep.id,
      actorUser: input.actorUser,
      actorName: input.actorName,
      actorRoles: input.actorRoles,
      reason: "شروع workflow نامه",
      details: {},
    });
  }).then(() => getLetterWorkflowState(input.letterName));
}

export async function applyWorkflowTransition(input: {
  workflow: LetterWorkflowState;
  transition: WorkflowTransition;
  toStep: WorkflowStep;
  actorUser: string;
  actorName: string;
  actorRoles: string[];
  reason: string | null;
  details: Record<string, string>;
  selectedUser?: string;
  selectedRole?: string;
  signature?: ValidatedSignature;
}) {
  return withWorkflowTransaction(async (connection) => {
    await connection.execute<ResultSetHeader>(
      "UPDATE pksp_corr_workflow_assignments SET status = 'closed', closed_at = CURRENT_TIMESTAMP(6) WHERE instance_id = ? AND status = 'open'",
      [input.workflow.instance.id],
    );

    const assignment = resolveNextAssignment(input.toStep, {
      selectedUser: input.selectedUser,
      selectedRole: input.selectedRole,
    });
    const completedAt = input.toStep.isTerminal ? "CURRENT_TIMESTAMP(6)" : "NULL";

    await connection.query(
      `UPDATE pksp_corr_workflow_instances
       SET current_step_id = ?,
           current_owner_user = ?,
           current_owner_role = ?,
           current_owner_department = ?,
           coarse_status = ?,
           completed_at = ${completedAt}
       WHERE id = ?`,
      [
        input.toStep.id,
        assignment.user,
        assignment.role,
        assignment.department,
        input.toStep.coarseStatus,
        input.workflow.instance.id,
      ],
    );

    if (!input.toStep.isTerminal && (assignment.user || assignment.role || assignment.department)) {
      await createAssignment(connection, {
        instanceId: input.workflow.instance.id,
        step: input.toStep,
        user: assignment.user,
        role: assignment.role,
        department: assignment.department,
      });
    }

    const eventId = await createWorkflowEvent(connection, {
      instanceId: input.workflow.instance.id,
      letterName: input.workflow.instance.letterName,
      eventType: input.signature ? "signature" : "transition",
      actionCode: input.transition.actionCode,
      fromStepId: input.workflow.instance.currentStepId,
      toStepId: input.toStep.id,
      actorUser: input.actorUser,
      actorName: input.actorName,
      actorRoles: input.actorRoles,
      reason: input.reason,
      details: input.details,
    });

    if (input.signature) {
      await connection.execute<ResultSetHeader>(
        `INSERT INTO pksp_corr_workflow_signatures
          (id, instance_id, event_id, letter_name, actor_user, actor_name, signature_png, signature_sha256, size_bytes, reason)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          randomUUID(),
          input.workflow.instance.id,
          eventId,
          input.workflow.instance.letterName,
          input.actorUser,
          input.actorName,
          input.signature.buffer,
          input.signature.sha256,
          input.signature.sizeBytes,
          input.reason,
        ],
      );
    }
  }).then(() => getLetterWorkflowState(input.workflow.instance.letterName));
}

async function createAssignment(
  executor: WorkflowDbExecutor,
  input: { instanceId: string; step: WorkflowStep; user: string | null; role: string | null; department: string | null },
) {
  const dueAt = input.step.dueDays ? addDays(input.step.dueDays) : null;
  await executor.execute<ResultSetHeader>(
    `INSERT INTO pksp_corr_workflow_assignments
      (id, instance_id, step_id, assigned_to_user, assigned_to_role, assigned_to_department, due_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [randomUUID(), input.instanceId, input.step.id, input.user, input.role, input.department, dueAt],
  );
}

async function createWorkflowEvent(
  executor: WorkflowDbExecutor,
  input: {
    instanceId: string;
    letterName: string;
    eventType: WorkflowEvent["eventType"];
    actionCode: string | null;
    fromStepId: string | null;
    toStepId: string | null;
    actorUser: string;
    actorName: string;
    actorRoles: string[];
    reason: string | null;
    details: Record<string, string>;
  },
) {
  const id = randomUUID();
  await executor.execute<ResultSetHeader>(
    `INSERT INTO pksp_corr_workflow_events
      (id, instance_id, letter_name, event_type, action_code, from_step_id, to_step_id, actor_user, actor_name, actor_roles_json, reason, details_json)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      input.instanceId,
      input.letterName,
      input.eventType,
      input.actionCode,
      input.fromStepId,
      input.toStepId,
      input.actorUser,
      input.actorName,
      JSON.stringify(input.actorRoles),
      input.reason,
      JSON.stringify(input.details),
    ],
  );
  return id;
}

function resolveInitialAssignment(step: WorkflowStep, actorUser: string) {
  if (step.actorType === "none") {
    return { user: null, role: null, department: null };
  }
  if (step.actorType === "user") {
    return { user: step.actorValue, role: null, department: null };
  }
  if (step.actorType === "role") {
    return { user: null, role: step.actorValue, department: null };
  }
  if (step.actorType === "department") {
    return { user: null, role: null, department: step.actorValue };
  }
  return { user: actorUser, role: null, department: null };
}

function resolveNextAssignment(step: WorkflowStep, selected: { selectedUser?: string; selectedRole?: string }) {
  if (step.actorType === "selected_user") {
    return { user: selected.selectedUser?.trim() || null, role: null, department: null };
  }
  if (step.actorType === "selected_role") {
    return { user: null, role: selected.selectedRole?.trim() || null, department: null };
  }
  return resolveInitialAssignment(step, selected.selectedUser || "");
}

function addDays(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 19).replace("T", " ");
}

function mapTemplateSummary(row: TemplateRow): WorkflowTemplateSummary {
  return {
    id: row.id,
    name: row.name,
    description: row.description ?? "",
    appliesToLetterType: row.applies_to_letter_type,
    version: Number(row.version),
    isActive: Boolean(row.is_active),
    stepCount: Number(row.step_count ?? 0),
    transitionCount: Number(row.transition_count ?? 0),
    updatedAt: row.updated_at,
  };
}

function mapStep(row: StepRow): WorkflowStep {
  return {
    id: row.id,
    templateId: row.template_id,
    code: row.code,
    labelFa: row.label_fa,
    orderIndex: Number(row.order_index),
    coarseStatus: row.coarse_status,
    actorType: row.actor_type,
    actorValue: row.actor_value,
    dueDays: row.due_days === null ? null : Number(row.due_days),
    isTerminal: Boolean(row.is_terminal),
    requiresSignature: Boolean(row.requires_signature),
  };
}

function mapTransition(row: TransitionRow): WorkflowTransition {
  return {
    id: row.id,
    templateId: row.template_id,
    fromStepId: row.from_step_id,
    toStepId: row.to_step_id,
    actionCode: row.action_code,
    labelFa: row.label_fa,
    requiresReason: Boolean(row.requires_reason),
    requiresSignature: Boolean(row.requires_signature),
    assignmentMode: row.assignment_mode,
    sortOrder: Number(row.sort_order),
    conditions: [],
    inputFields: [],
  };
}

function mapCondition(row: ConditionRow): WorkflowCondition {
  return {
    id: row.id,
    transitionId: row.transition_id,
    fieldName: row.field_name,
    operator: row.operator,
    valueText: row.value_text ?? "",
    priority: Number(row.priority),
    enabled: Boolean(row.enabled),
  };
}

function mapInputField(row: InputFieldRow): WorkflowInputField {
  return {
    id: row.id,
    transitionId: row.transition_id,
    fieldName: row.field_name,
    labelFa: row.label_fa,
    fieldType: row.field_type,
    required: Boolean(row.required),
    options: parseJsonArray(row.options_json),
    sortOrder: Number(row.sort_order),
  };
}

function mapInstance(row: InstanceRow): WorkflowInstance {
  return {
    id: row.id,
    letterName: row.letter_name,
    templateId: row.template_id,
    templateVersion: Number(row.template_version),
    currentStepId: row.current_step_id,
    currentOwnerUser: row.current_owner_user,
    currentOwnerRole: row.current_owner_role,
    currentOwnerDepartment: row.current_owner_department,
    coarseStatus: row.coarse_status,
    startedBy: row.started_by,
    startedAt: row.started_at,
    updatedAt: row.updated_at,
    completedAt: row.completed_at,
  };
}

function mapAssignment(row: AssignmentRow): WorkflowAssignment {
  return {
    id: row.id,
    instanceId: row.instance_id,
    stepId: row.step_id,
    assignedToUser: row.assigned_to_user,
    assignedToRole: row.assigned_to_role,
    assignedToDepartment: row.assigned_to_department,
    status: row.status,
    dueAt: row.due_at,
    openedAt: row.opened_at,
    closedAt: row.closed_at,
  };
}

function mapEvent(row: EventRow): WorkflowEvent {
  return {
    id: row.id,
    instanceId: row.instance_id,
    letterName: row.letter_name,
    eventType: row.event_type,
    actionCode: row.action_code,
    fromStepId: row.from_step_id,
    toStepId: row.to_step_id,
    actorUser: row.actor_user,
    actorName: row.actor_name,
    actorRoles: parseJsonArray(row.actor_roles_json),
    reason: row.reason,
    details: parseJsonObject(row.details_json),
    createdAt: row.created_at,
  };
}

function mapSignature(row: SignatureRow) {
  return {
    id: row.id,
    instanceId: row.instance_id,
    eventId: row.event_id,
    letterName: row.letter_name,
    actorUser: row.actor_user,
    actorName: row.actor_name,
    signatureDataUrl: signatureBufferToDataUrl(row.signature_png),
    signatureSha256: row.signature_sha256,
    sizeBytes: Number(row.size_bytes),
    reason: row.reason,
    signedAt: row.signed_at,
  };
}

function mapLetterhead(row: LetterheadRow): LetterheadTemplate {
  return {
    id: row.id,
    name: row.name,
    titleFa: row.title_fa,
    headerHtml: row.header_html,
    footerHtml: row.footer_html,
    isDefault: Boolean(row.is_default),
    active: Boolean(row.active),
    updatedAt: row.updated_at,
  };
}

function parseJsonArray(value: string | string[] | null) {
  if (Array.isArray(value)) {
    return value.map(String);
  }
  if (!value) {
    return [];
  }
  try {
    const parsed = JSON.parse(value) as unknown;
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

function parseJsonObject(value: string | Record<string, string> | null): Record<string, string> {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, String(item)]));
  }
  if (!value) {
    return {};
  }
  if (typeof value !== "string") {
    return {};
  }
  try {
    const parsed = JSON.parse(value) as unknown;
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? Object.fromEntries(Object.entries(parsed).map(([key, item]) => [key, String(item)]))
      : {};
  } catch {
    return {};
  }
}
