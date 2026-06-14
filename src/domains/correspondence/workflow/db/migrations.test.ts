import { describe, expect, it, vi } from "vitest";
import { runMigrationsWithConnection } from "@/domains/correspondence/workflow/db/migrations";

function fakeConnection(appliedIds: string[] = []) {
  const calls: string[] = [];
  const connection = {
    query: vi.fn(async (sql: string) => {
      calls.push(sql);
      if (sql === "SELECT id FROM pksp_workflow_schema_migrations") {
        return [appliedIds.map((id) => ({ id })), []];
      }
      return [[], []];
    }),
    beginTransaction: vi.fn(async () => undefined),
    commit: vi.fn(async () => undefined),
    rollback: vi.fn(async () => undefined),
  };

  return { connection: connection as never, calls, raw: connection };
}

describe("correspondence workflow migrations", () => {
  it("skips migrations that are already recorded", async () => {
    const { connection, raw } = fakeConnection(["001_correspondence_workflow_core"]);

    await expect(runMigrationsWithConnection(connection)).resolves.toEqual({
      applied: [],
      skipped: ["001_correspondence_workflow_core"],
    });
    expect(raw.beginTransaction).not.toHaveBeenCalled();
  });

  it("applies and records missing migrations", async () => {
    const { connection, calls, raw } = fakeConnection();

    await expect(runMigrationsWithConnection(connection)).resolves.toEqual({
      applied: ["001_correspondence_workflow_core"],
      skipped: [],
    });
    expect(raw.beginTransaction).toHaveBeenCalledTimes(1);
    expect(raw.commit).toHaveBeenCalledTimes(1);
    expect(raw.rollback).not.toHaveBeenCalled();
    expect(calls).toContain("INSERT INTO pksp_workflow_schema_migrations (id) VALUES (?)");
  });
});
