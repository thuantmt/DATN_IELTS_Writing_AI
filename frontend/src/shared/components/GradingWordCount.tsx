export type GradingLength = {
  wordCount: number;
  minimumGradingWords: number;
  targetWords: number;
};

export function GradingWordCount({ length, showMinimum = true }: { length: GradingLength; showMinimum?: boolean }) {
  const { wordCount, minimumGradingWords, targetWords } = length;
  return (
    <p aria-live="polite">
      <strong>{wordCount} từ.</strong>{" "}
      {showMinimum && wordCount < minimumGradingWords ? (
        <span>Cần ít nhất {minimumGradingWords} từ để gửi chấm.</span>
      ) : wordCount < targetWords ? (
        <span className="muted">Dưới mốc {targetWords} từ của đề.</span>
      ) : null}
    </p>
  );
}
