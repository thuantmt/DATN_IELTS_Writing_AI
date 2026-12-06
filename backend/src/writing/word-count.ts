import { UnprocessableEntityException } from "@nestjs/common";

const MINIMUM_GRADING_WORDS = 50;

// Match the writing editor: each run of non-whitespace characters is one word.
function countWords(text: string) {
  return text.match(/\S+/gu)?.length ?? 0;
}

export function gradingLength(text: string, task: string) {
  return {
    wordCount: countWords(text),
    minimumGradingWords: MINIMUM_GRADING_WORDS,
    targetWords: task === "Task 1" ? 150 : 250,
  };
}

export function requireGradableLength(text: string) {
  const wordCount = countWords(text);
  if (wordCount < MINIMUM_GRADING_WORDS) {
    throw new UnprocessableEntityException({
      code: "WORD_COUNT_TOO_LOW",
      message: `Bản đã nộp có ${wordCount} từ. Cần ít nhất ${MINIMUM_GRADING_WORDS} từ để gửi chấm.`,
    });
  }
}
