import { BadRequestException } from "@nestjs/common";

export const writingSkills = ["TA", "TR", "CC", "LR", "GRA"];

export function validateSkills(value: unknown, task: string): string[] | undefined {
  if (value === undefined) return undefined;
  if (!Array.isArray(value) || value.some(skill =>
    typeof skill !== "string" || !writingSkills.includes(skill) ||
    (skill === "TA" && task !== "Task 1") || (skill === "TR" && task !== "Task 2")
  )) throw new BadRequestException("Kỹ năng phải thuộc các tiêu chí của Task đã chọn.");
  return [...new Set<string>(value)];
}
