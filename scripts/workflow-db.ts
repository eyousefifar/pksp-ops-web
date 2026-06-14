#!/usr/bin/env bun
import { runCorrespondenceWorkflowMigrations } from "../src/domains/correspondence/workflow/db/migrations";
import { seedCorrespondenceWorkflowDefaults } from "../src/domains/correspondence/workflow/db/seed";
import { closeWorkflowDbPool } from "../src/lib/workflow-db/client";

const command = process.argv[2];

if (command !== "migrate" && command !== "seed") {
  console.error("Usage: bun scripts/workflow-db.ts <migrate|seed>");
  process.exit(1);
}

try {
  if (command === "migrate") {
    const result = await runCorrespondenceWorkflowMigrations();
    console.log(JSON.stringify({ status: "ok", ...result }, null, 2));
  } else {
    const summary = await seedCorrespondenceWorkflowDefaults();
    console.log(JSON.stringify({ status: "ok", summary }, null, 2));
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
} finally {
  await closeWorkflowDbPool();
}
