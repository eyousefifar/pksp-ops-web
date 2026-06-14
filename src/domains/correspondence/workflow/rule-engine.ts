import type { CorrespondenceLetter } from "@/domains/correspondence/model";
import type { WorkflowCondition } from "@/domains/correspondence/workflow/model";

type LetterField = keyof Pick<
  CorrespondenceLetter,
  "name" | "title" | "letter_type" | "subject" | "sender" | "recipient" | "status" | "priority" | "project" | "department" | "owner"
>;

const allowedLetterFields = new Set<string>([
  "name",
  "title",
  "letter_type",
  "subject",
  "sender",
  "recipient",
  "status",
  "priority",
  "project",
  "department",
  "owner",
]);

export function evaluateWorkflowConditions(conditions: WorkflowCondition[], letter: CorrespondenceLetter) {
  return conditions.filter((condition) => condition.enabled).every((condition) => evaluateWorkflowCondition(condition, letter));
}

export function evaluateWorkflowCondition(condition: WorkflowCondition, letter: CorrespondenceLetter) {
  const actual = getLetterFieldValue(letter, condition.fieldName);
  const expected = condition.valueText.trim();

  switch (condition.operator) {
    case "equals":
      return actual === expected;
    case "not_equals":
      return actual !== expected;
    case "contains":
      return actual.toLocaleLowerCase().includes(expected.toLocaleLowerCase());
    case "is_empty":
      return actual.length === 0;
    case "is_not_empty":
      return actual.length > 0;
    case "in":
      return expected
        .split(",")
        .map((value) => value.trim())
        .filter(Boolean)
        .includes(actual);
  }
}

export function getLetterFieldValue(letter: CorrespondenceLetter, fieldName: string) {
  if (!allowedLetterFields.has(fieldName)) {
    return "";
  }

  const value = letter[fieldName as LetterField];
  return value === null || value === undefined ? "" : String(value);
}
