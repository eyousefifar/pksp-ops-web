import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ListPagination } from "./list-pagination";

describe("ListPagination", () => {
  it("preserves active filters and omits page=1 from previous links", () => {
    render(
      <ListPagination
        basePath="/crm/leads"
        page={2}
        pageSize={20}
        itemCount={20}
        query={{ status: "Open", search: "QA", source: "" }}
      />,
    );

    expect(screen.getByRole("navigation", { name: "صفحه‌بندی فهرست" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /قبلی/ })).toHaveAttribute("href", "/crm/leads?status=Open&search=QA");
    expect(screen.getByRole("link", { name: /بعدی/ })).toHaveAttribute("href", "/crm/leads?status=Open&search=QA&page=3");
  });

  it("hides itself on the first short page", () => {
    const { container } = render(<ListPagination basePath="/tasks" page={1} pageSize={20} itemCount={3} />);

    expect(container).toBeEmptyDOMElement();
  });
});
