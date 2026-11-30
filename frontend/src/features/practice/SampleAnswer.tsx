import { sampleAnswers } from "./sampleAnswers";

export function SampleAnswer({ versionId }: { versionId: string }) {
  const answer = sampleAnswers[versionId];
  if (!answer) return null;
  return (
    <details className="sample-answer">
      <summary>Bài mẫu tham khảo</summary>
      <div lang="en">
        {answer.split("\n\n").map(paragraph => <p key={paragraph}>{paragraph}</p>)}
      </div>
    </details>
  );
}
