import { describe, expect, it } from "vitest";
import { projectFormSchema, projectPriorityValues } from "./model";

const baseProject = {
  project_name: "QA Project",
  status: "Open",
  company: "PKSP",
  notes: "",
};

describe("project model", () => {
  it("accepts the live ERPNext Project priority Select options", () => {
    for (const priority of projectPriorityValues) {
      expect(projectFormSchema.parse({ ...baseProject, priority }).priority).toBe(priority);
    }
  });

  it("rejects Project priority values outside ERPNext metadata", () => {
    expect(() => projectFormSchema.parse({ ...baseProject, priority: "Urgent" })).toThrow();
    expect(() => projectFormSchema.parse({ ...baseProject, priority: "" })).toThrow();
  });
});
