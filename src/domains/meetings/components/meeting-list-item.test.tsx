import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Meeting } from "../model";
import { MeetingListItem } from "./meeting-list-item";

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

describe("MeetingListItem", () => {
  it("keeps long live-record text inside the mobile card", () => {
    const location = "very-long-meeting-location-without-breaks-floor-12-room-1234567890";
    const meeting: Meeting = {
      name: "EV00003",
      subject: "جلسه بسیار طولانی برای بررسی عدم خروج کارت از عرض موبایل و متن پیوسته 1234567890",
      event_category: "Meeting",
      event_type: "Private",
      starts_on: "2026-06-13T09:00:00.000Z",
      status: "Open",
      location,
      modified: "2026-06-13T09:00:00.000Z",
    };

    render(<MeetingListItem meeting={meeting} />);

    const card = screen.getByRole("link");
    expect(card).toHaveClass("block", "min-w-0", "max-w-full");
    expect(screen.getByText(meeting.subject)).toHaveClass("max-w-full", "break-words", "sm:truncate");
    expect(screen.getByText(location)).toHaveClass("max-w-full", "break-words");
  });
});
