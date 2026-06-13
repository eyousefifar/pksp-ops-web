import type { ReactNode } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LeadDetailScreen } from "./lead-detail-screen";
import { getLeadDetail } from "../adapters/frappe/get-lead-detail";
import { getCommunicationsList } from "../adapters/frappe/get-communications-list";
import { FrappeRequestError } from "@/lib/frappe/errors";

const mocks = vi.hoisted(() => ({
  notFound: vi.fn(() => {
    throw new Error("not found");
  }),
}));

vi.mock("next/navigation", () => ({
  notFound: mocks.notFound,
}));

vi.mock("../adapters/frappe/get-lead-detail", () => ({
  getLeadDetail: vi.fn(),
}));

vi.mock("../adapters/frappe/get-communications-list", () => ({
  getCommunicationsList: vi.fn(),
}));

vi.mock("../components/lead-status-badge", () => ({
  LeadStatusBadge: ({ status }: { status: string }) => <span>{status}</span>,
}));

vi.mock("../components/communication-form", () => ({
  CommunicationForm: () => <div data-testid="communication-form" />,
}));

vi.mock("../components/activity-timeline", () => ({
  ActivityTimeline: ({ communications }: { communications: unknown[] }) => (
    <div data-testid="activity-timeline">{communications.length}</div>
  ),
}));

vi.mock("@/components/ui/button", () => ({
  Button: ({ children }: { children: ReactNode }) => <button>{children}</button>,
}));

describe("LeadDetailScreen", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it("renders a recoverable detail error for non-404 ERPNext failures", async () => {
    vi.mocked(getLeadDetail).mockRejectedValue(
      new FrappeRequestError({
        status: 403,
        message: "Forbidden",
        userMessageFa: "شما به این عملیات در ERPNext دسترسی ندارید.",
      }),
    );

    render(await LeadDetailScreen({ name: "CRM-LEAD-2026-00059" }));

    expect(screen.getByText("بارگذاری سرنخ با خطا مواجه شد.")).toBeInTheDocument();
    expect(screen.getByText("شما به این عملیات در ERPNext دسترسی ندارید.")).toBeInTheDocument();
    expect(mocks.notFound).not.toHaveBeenCalled();
  });

  it("keeps real missing Lead records on the Next.js 404 path", async () => {
    vi.mocked(getLeadDetail).mockRejectedValue(
      new FrappeRequestError({
        status: 404,
        message: "Not found",
        userMessageFa: "رکورد مورد نظر در ERPNext پیدا نشد یا به آن دسترسی ندارید.",
      }),
    );

    const ui = await LeadDetailScreen({ name: "CRM-LEAD-MISSING" });

    expect(() => render(ui)).toThrow("not found");
    expect(mocks.notFound).toHaveBeenCalled();
  });

  it("keeps the Lead detail visible when the activity feed fails", async () => {
    vi.mocked(getLeadDetail).mockResolvedValue({
      name: "CRM-LEAD-2026-00059",
      lead_name: "QA Lead",
      status: "Open",
      modified: "2026-06-11 10:00:00.000000",
    });
    vi.mocked(getCommunicationsList).mockRejectedValue(new Error("activity parser drift"));

    render(await LeadDetailScreen({ name: "CRM-LEAD-2026-00059" }));

    expect(screen.getByRole("heading", { name: "QA Lead" })).toBeInTheDocument();
    expect(screen.getByTestId("communication-form")).toBeInTheDocument();
    expect(screen.getByText("فعالیت‌های سرنخ بارگذاری نشد.")).toBeInTheDocument();
    expect(mocks.notFound).not.toHaveBeenCalled();
  });
});
