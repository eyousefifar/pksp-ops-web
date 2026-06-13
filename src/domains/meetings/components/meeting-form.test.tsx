import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { meetingCopy } from "../copy";
import { MeetingForm } from "./meeting-form";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    back: vi.fn(),
    push: vi.fn(),
    refresh: vi.fn(),
  }),
}));

vi.mock("../usecases/create-meeting-action", () => ({
  createMeetingAction: vi.fn(),
}));

vi.mock("../usecases/update-meeting-action", () => ({
  updateMeetingAction: vi.fn(),
}));

describe("MeetingForm", () => {
  afterEach(() => {
    cleanup();
  });

  it("associates meeting labels with their controls", () => {
    render(<MeetingForm />);

    expect(screen.getByLabelText(meetingCopy.fields.category)).toBeInTheDocument();
    expect(screen.getByLabelText(meetingCopy.fields.type)).toBeInTheDocument();
    expect(screen.getByLabelText(meetingCopy.fields.status)).toBeInTheDocument();
    expect(screen.getByLabelText(meetingCopy.fields.description)).toBeInTheDocument();
    expect(screen.getByLabelText(meetingCopy.fields.all_day)).toBeInTheDocument();
  });
});
