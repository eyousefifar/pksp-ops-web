import { describe, expect, it } from "vitest";
import { buildWorkDeskFixture } from "@/domains/platform/fixtures/work-desk-fixture";
import { workDeskOverviewSchema } from "@/domains/platform/model";

describe("platform work desk model", () => {
  it("accepts the fallback work desk fixture", () => {
    expect(workDeskOverviewSchema.parse(buildWorkDeskFixture()).queueItems).toHaveLength(3);
  });

  it("keeps fixture queue links on routed module pages", () => {
    const fixture = workDeskOverviewSchema.parse(buildWorkDeskFixture());

    expect(fixture.queueItems.map((item) => item.href)).toEqual(["/correspondence", "/documents", "/tasks"]);
  });

  it("rejects unsupported workflow statuses", () => {
    const fixture = buildWorkDeskFixture();
    expect(() =>
      workDeskOverviewSchema.parse({
        ...fixture,
        queueItems: [{ ...fixture.queueItems[0], status: "waiting_for_magic" }],
      }),
    ).toThrow();
  });
});
