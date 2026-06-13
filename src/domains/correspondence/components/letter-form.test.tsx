import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { correspondenceCopy } from "../copy";
import { LetterForm } from "./letter-form";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    back: vi.fn(),
    push: vi.fn(),
    refresh: vi.fn(),
  }),
}));

vi.mock("../usecases/create-letter-action", () => ({
  createLetterAction: vi.fn(),
}));

vi.mock("../usecases/update-letter-action", () => ({
  updateLetterAction: vi.fn(),
}));

describe("LetterForm", () => {
  afterEach(() => {
    cleanup();
  });

  it("associates select and textarea labels with their controls", () => {
    render(<LetterForm />);

    expect(screen.getByLabelText(correspondenceCopy.fields.letter_type)).toBeInTheDocument();
    expect(screen.getByLabelText(correspondenceCopy.fields.status)).toBeInTheDocument();
    expect(screen.getByLabelText(correspondenceCopy.fields.priority)).toBeInTheDocument();
    expect(screen.getByLabelText(correspondenceCopy.fields.body)).toBeInTheDocument();
  });
});
