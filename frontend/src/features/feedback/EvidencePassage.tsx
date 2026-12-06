import { useEffect, useRef } from "react";

export type EvidenceAnchor = {versionId: string; start: number; end: number};
export type Evidence = {evidence?: string | null; evidenceAnchor?: EvidenceAnchor | null};

export function locateEvidence({evidence, evidenceAnchor}: Evidence, versionId: string, text?: string) {
  if (text === undefined || typeof evidence !== "string" || !evidence.trim()) return;
  if (evidenceAnchor) {
    const {start, end} = evidenceAnchor;
    if (evidenceAnchor.versionId === versionId && Number.isInteger(start) && Number.isInteger(end) &&
        start >= 0 && end > start && end <= text.length && text.slice(start, end) === evidence) {
      return evidenceAnchor;
    }
    return;
  }
  const start = text.indexOf(evidence);
  if (start >= 0 && text.indexOf(evidence, start + 1) === -1) {
    return {versionId, start, end: start + evidence.length};
  }
}

export function SubmittedEssay({text, highlight}: {text: string; highlight?: EvidenceAnchor}) {
  const mark = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!highlight) return;
    const frame = window.requestAnimationFrame(() => {
      mark.current?.focus({preventScroll: true});
      mark.current?.scrollIntoView({block: "center", inline: "nearest"});
    });
    return () => window.cancelAnimationFrame(frame);
  }, [highlight]);

  return <p className="essay-text">{highlight ? <>
    {text.slice(0, highlight.start)}
    <mark ref={mark} className="essay-evidence" tabIndex={-1}>{text.slice(highlight.start, highlight.end)}</mark>
    {text.slice(highlight.end)}
  </> : text}</p>;
}
