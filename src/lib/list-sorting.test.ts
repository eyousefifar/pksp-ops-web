import { describe, expect, it } from "vitest";
import { getListOrderBy, normalizeListSort } from "./list-sorting";

describe("list sorting helpers", () => {
  const options = [
    { value: "modified_desc", label: "آخرین تغییر" },
    { value: "status_asc", label: "وضعیت" },
  ];

  it("normalizes unsupported route sort keys to the screen fallback", () => {
    expect(normalizeListSort("status_asc", options, "modified_desc")).toBe("status_asc");
    expect(normalizeListSort("unsafe desc", options, "modified_desc")).toBe("modified_desc");
  });

  it("maps supported sort keys to whitelisted ERPNext order_by values", () => {
    expect(
      getListOrderBy(
        "status_asc",
        { modified_desc: "modified desc", status_asc: "status asc" },
        "modified_desc",
      ),
    ).toBe("status asc");
    expect(
      getListOrderBy(
        "status desc; drop",
        { modified_desc: "modified desc", status_asc: "status asc" },
        "modified_desc",
      ),
    ).toBe("modified desc");
  });
});
