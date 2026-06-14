import mysql, { type Connection, type PoolConnection, type RowDataPacket } from "mysql2/promise";
import { requireWorkflowDbConfig } from "@/lib/workflow-db/config";

type Migration = {
  id: string;
  statements: string[];
};

type MigrationConnection = Connection | PoolConnection;

const migrations: Migration[] = [
  {
    id: "001_correspondence_workflow_core",
    statements: [
      `CREATE TABLE IF NOT EXISTS pksp_workflow_schema_migrations (
        id varchar(120) PRIMARY KEY,
        applied_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
      `CREATE TABLE IF NOT EXISTS pksp_corr_workflow_templates (
        id varchar(80) PRIMARY KEY,
        name varchar(180) NOT NULL,
        description text NULL,
        applies_to_letter_type varchar(32) NOT NULL DEFAULT 'Incoming',
        version int NOT NULL DEFAULT 1,
        is_active tinyint(1) NOT NULL DEFAULT 0,
        created_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        updated_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        UNIQUE KEY uq_pksp_corr_workflow_template_name_version (name, version)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
      `CREATE TABLE IF NOT EXISTS pksp_corr_workflow_steps (
        id varchar(80) PRIMARY KEY,
        template_id varchar(80) NOT NULL,
        code varchar(80) NOT NULL,
        label_fa varchar(180) NOT NULL,
        order_index int NOT NULL DEFAULT 0,
        coarse_status varchar(32) NOT NULL DEFAULT 'In Review',
        actor_type varchar(32) NOT NULL DEFAULT 'role',
        actor_value varchar(180) NULL,
        due_days int NULL,
        is_terminal tinyint(1) NOT NULL DEFAULT 0,
        requires_signature tinyint(1) NOT NULL DEFAULT 0,
        created_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        updated_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        UNIQUE KEY uq_pksp_corr_workflow_step_code (template_id, code),
        KEY idx_pksp_corr_workflow_steps_template_order (template_id, order_index),
        CONSTRAINT fk_pksp_corr_workflow_steps_template FOREIGN KEY (template_id)
          REFERENCES pksp_corr_workflow_templates(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
      `CREATE TABLE IF NOT EXISTS pksp_corr_workflow_transitions (
        id varchar(80) PRIMARY KEY,
        template_id varchar(80) NOT NULL,
        from_step_id varchar(80) NOT NULL,
        to_step_id varchar(80) NOT NULL,
        action_code varchar(80) NOT NULL,
        label_fa varchar(180) NOT NULL,
        requires_reason tinyint(1) NOT NULL DEFAULT 0,
        requires_signature tinyint(1) NOT NULL DEFAULT 0,
        assignment_mode varchar(32) NOT NULL DEFAULT 'target_step_actor',
        sort_order int NOT NULL DEFAULT 0,
        created_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        updated_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        UNIQUE KEY uq_pksp_corr_workflow_transition_action (template_id, from_step_id, action_code),
        KEY idx_pksp_corr_workflow_transitions_from (from_step_id, sort_order),
        CONSTRAINT fk_pksp_corr_workflow_transitions_template FOREIGN KEY (template_id)
          REFERENCES pksp_corr_workflow_templates(id) ON DELETE CASCADE,
        CONSTRAINT fk_pksp_corr_workflow_transitions_from FOREIGN KEY (from_step_id)
          REFERENCES pksp_corr_workflow_steps(id) ON DELETE CASCADE,
        CONSTRAINT fk_pksp_corr_workflow_transitions_to FOREIGN KEY (to_step_id)
          REFERENCES pksp_corr_workflow_steps(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
      `CREATE TABLE IF NOT EXISTS pksp_corr_workflow_conditions (
        id varchar(80) PRIMARY KEY,
        transition_id varchar(80) NOT NULL,
        field_name varchar(120) NOT NULL,
        operator varchar(32) NOT NULL,
        value_text varchar(255) NULL,
        priority int NOT NULL DEFAULT 0,
        enabled tinyint(1) NOT NULL DEFAULT 1,
        created_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        updated_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        KEY idx_pksp_corr_workflow_conditions_transition (transition_id, priority),
        CONSTRAINT fk_pksp_corr_workflow_conditions_transition FOREIGN KEY (transition_id)
          REFERENCES pksp_corr_workflow_transitions(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
      `CREATE TABLE IF NOT EXISTS pksp_corr_workflow_input_fields (
        id varchar(80) PRIMARY KEY,
        transition_id varchar(80) NOT NULL,
        field_name varchar(120) NOT NULL,
        label_fa varchar(180) NOT NULL,
        field_type varchar(32) NOT NULL DEFAULT 'textarea',
        required tinyint(1) NOT NULL DEFAULT 0,
        options_json json NULL,
        sort_order int NOT NULL DEFAULT 0,
        created_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        updated_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        UNIQUE KEY uq_pksp_corr_workflow_input_field (transition_id, field_name),
        CONSTRAINT fk_pksp_corr_workflow_input_fields_transition FOREIGN KEY (transition_id)
          REFERENCES pksp_corr_workflow_transitions(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
      `CREATE TABLE IF NOT EXISTS pksp_corr_workflow_instances (
        id varchar(80) PRIMARY KEY,
        letter_name varchar(140) NOT NULL,
        template_id varchar(80) NOT NULL,
        template_version int NOT NULL,
        current_step_id varchar(80) NOT NULL,
        current_owner_user varchar(180) NULL,
        current_owner_role varchar(180) NULL,
        current_owner_department varchar(180) NULL,
        coarse_status varchar(32) NOT NULL DEFAULT 'Registered',
        started_by varchar(180) NOT NULL,
        started_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        updated_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        completed_at datetime(6) NULL,
        UNIQUE KEY uq_pksp_corr_workflow_instance_letter (letter_name),
        KEY idx_pksp_corr_workflow_instances_owner_user (current_owner_user),
        KEY idx_pksp_corr_workflow_instances_owner_role (current_owner_role),
        CONSTRAINT fk_pksp_corr_workflow_instances_template FOREIGN KEY (template_id)
          REFERENCES pksp_corr_workflow_templates(id),
        CONSTRAINT fk_pksp_corr_workflow_instances_step FOREIGN KEY (current_step_id)
          REFERENCES pksp_corr_workflow_steps(id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
      `CREATE TABLE IF NOT EXISTS pksp_corr_workflow_assignments (
        id varchar(80) PRIMARY KEY,
        instance_id varchar(80) NOT NULL,
        step_id varchar(80) NOT NULL,
        assigned_to_user varchar(180) NULL,
        assigned_to_role varchar(180) NULL,
        assigned_to_department varchar(180) NULL,
        status varchar(32) NOT NULL DEFAULT 'open',
        due_at datetime(6) NULL,
        opened_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        closed_at datetime(6) NULL,
        KEY idx_pksp_corr_workflow_assignments_instance_status (instance_id, status),
        CONSTRAINT fk_pksp_corr_workflow_assignments_instance FOREIGN KEY (instance_id)
          REFERENCES pksp_corr_workflow_instances(id) ON DELETE CASCADE,
        CONSTRAINT fk_pksp_corr_workflow_assignments_step FOREIGN KEY (step_id)
          REFERENCES pksp_corr_workflow_steps(id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
      `CREATE TABLE IF NOT EXISTS pksp_corr_workflow_events (
        id varchar(80) PRIMARY KEY,
        instance_id varchar(80) NOT NULL,
        letter_name varchar(140) NOT NULL,
        event_type varchar(40) NOT NULL,
        action_code varchar(80) NULL,
        from_step_id varchar(80) NULL,
        to_step_id varchar(80) NULL,
        actor_user varchar(180) NOT NULL,
        actor_name varchar(180) NOT NULL,
        actor_roles_json json NULL,
        reason text NULL,
        details_json json NULL,
        created_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        KEY idx_pksp_corr_workflow_events_instance_created (instance_id, created_at),
        CONSTRAINT fk_pksp_corr_workflow_events_instance FOREIGN KEY (instance_id)
          REFERENCES pksp_corr_workflow_instances(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
      `CREATE TABLE IF NOT EXISTS pksp_corr_workflow_signatures (
        id varchar(80) PRIMARY KEY,
        instance_id varchar(80) NOT NULL,
        event_id varchar(80) NOT NULL,
        letter_name varchar(140) NOT NULL,
        actor_user varchar(180) NOT NULL,
        actor_name varchar(180) NOT NULL,
        signature_png longblob NOT NULL,
        signature_sha256 char(64) NOT NULL,
        size_bytes int NOT NULL,
        reason text NULL,
        signed_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        KEY idx_pksp_corr_workflow_signatures_letter (letter_name, signed_at),
        CONSTRAINT fk_pksp_corr_workflow_signatures_instance FOREIGN KEY (instance_id)
          REFERENCES pksp_corr_workflow_instances(id) ON DELETE CASCADE,
        CONSTRAINT fk_pksp_corr_workflow_signatures_event FOREIGN KEY (event_id)
          REFERENCES pksp_corr_workflow_events(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
      `CREATE TABLE IF NOT EXISTS pksp_corr_letterheads (
        id varchar(80) PRIMARY KEY,
        name varchar(180) NOT NULL,
        title_fa varchar(180) NOT NULL,
        header_html text NOT NULL,
        footer_html text NOT NULL,
        is_default tinyint(1) NOT NULL DEFAULT 0,
        active tinyint(1) NOT NULL DEFAULT 1,
        created_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        updated_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        UNIQUE KEY uq_pksp_corr_letterhead_name (name)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    ],
  },
];

export type MigrationResult = {
  applied: string[];
  skipped: string[];
};

export async function runCorrespondenceWorkflowMigrations(): Promise<MigrationResult> {
  const config = requireWorkflowDbConfig();
  const connection = await mysql.createConnection({
    host: config.host,
    port: config.port,
    database: config.database,
    user: config.user,
    password: config.password,
    multipleStatements: false,
    dateStrings: true,
  });

  try {
    return await runMigrationsWithConnection(connection);
  } finally {
    await connection.end();
  }
}

export async function runMigrationsWithConnection(connection: MigrationConnection): Promise<MigrationResult> {
  await connection.query(migrations[0].statements[0]);
  const [rows] = await connection.query<RowDataPacket[]>("SELECT id FROM pksp_workflow_schema_migrations");
  const appliedIds = new Set(rows.map((row) => String(row.id)));
  const result: MigrationResult = { applied: [], skipped: [] };

  for (const migration of migrations) {
    if (appliedIds.has(migration.id)) {
      result.skipped.push(migration.id);
      continue;
    }

    await connection.beginTransaction();
    try {
      for (const statement of migration.statements) {
        await connection.query(statement);
      }
      await connection.query("INSERT INTO pksp_workflow_schema_migrations (id) VALUES (?)", [migration.id]);
      await connection.commit();
      result.applied.push(migration.id);
    } catch (error) {
      await connection.rollback();
      throw error;
    }
  }

  return result;
}
