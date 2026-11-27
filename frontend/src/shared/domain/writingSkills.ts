export const writingSkills = {
  TA: "Task Achievement",
  TR: "Task Response",
  CC: "Coherence and Cohesion",
  LR: "Lexical Resource",
  GRA: "Grammatical Range and Accuracy",
} as const;

export function skillsForTask(task: string) {
  return Object.entries(writingSkills).filter(([code]) =>
    !(code === "TA" && task === "Task 2") && !(code === "TR" && task === "Task 1")
  );
}
