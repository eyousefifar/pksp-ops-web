import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { CorrespondenceLetter } from "../model";
import { LetterListItem } from "./letter-list-item";

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

describe("LetterListItem", () => {
  it("keeps long live-record text inside the mobile card", () => {
    const sender = "very-long-sender-name-without-breaks@example-company-domain.example";
    const recipient = "recipient-with-a-long-erpnext-generated-name@example-company-domain.example";
    const letter: CorrespondenceLetter = {
      name: "LETTER-26-00005",
      title: "نامه بسیار طولانی برای بررسی شکست چیدمان موبایل با شناسه و عنوان پیوسته 1234567890",
      letter_type: "Incoming",
      sender,
      recipient,
      status: "Registered",
      priority: "High",
      modified: "2026-06-13T09:00:00.000Z",
    };

    render(<LetterListItem letter={letter} />);

    const card = screen.getByRole("link");
    expect(card).toHaveClass("block", "min-w-0", "max-w-full");
    expect(screen.getByText(letter.title)).toHaveClass("max-w-full", "break-words", "sm:truncate");
    expect(screen.getByText(`از: ${sender}`)).toHaveClass("max-w-full", "break-words");
    expect(screen.getByText(`به: ${recipient}`)).toHaveClass("max-w-full", "break-words");
  });
});
