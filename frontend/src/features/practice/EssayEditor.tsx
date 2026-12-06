import { ChevronRight } from "lucide-react";
import type { Passage } from "./passage";
import type { RefObject } from "react";

type EssayEditorProps = {
  editorRef: RefObject<HTMLTextAreaElement | null>;
  text: string;
  outline: string;
  outlineOpen: boolean;
  locked: boolean;
  versionNumber: number;
  wordCount: number;
  minimumWords: number;
  onAsk?: () => void;
  onTextChange: (text: string, caret: number) => void;
  onOutlineChange: (outline: string) => void;
  onToggleOutline: () => void;
  onSelectionChange: (selection: Passage | null) => void;
};

export function EssayEditor({
  editorRef,
  text,
  outline,
  outlineOpen,
  locked,
  versionNumber,
  wordCount,
  minimumWords,
  onAsk,
  onTextChange,
  onOutlineChange,
  onToggleOutline,
  onSelectionChange,
}: EssayEditorProps) {
  return (
    <section className="card editor-card">
      <div className="editor-toolbar">
        <div className="inline">
          <span className="editor-pen">Aa</span>
          <strong>
            {locked ? `Phiên bản V${versionNumber}` : "Bài viết của bạn"}
          </strong>
        </div>
        <button className="text-link" aria-expanded={outlineOpen} onClick={onToggleOutline}>
          {outlineOpen ? "Ẩn" : "Mở"} dàn ý <ChevronRight size={14} />
        </button>
      </div>
      {outlineOpen && (
        <textarea
          className="outline"
          aria-label="Dàn ý"
          placeholder="Ghi ý chính ở đây. Dàn ý không tính vào số từ."
          value={outline}
          onChange={(e) => onOutlineChange(e.target.value)}
          disabled={locked}
        />
      )}
      <textarea
        ref={editorRef}
        className="essay-editor"
        aria-label="Nội dung bài viết"
        placeholder="Start with your first idea…"
        value={text}
        readOnly={locked}
        onChange={(e) => onTextChange(e.target.value, e.target.selectionStart)}
        onSelect={() => {
          const editor = editorRef.current;
          if (editor) {
            onSelectionChange(
              editor.selectionStart === editor.selectionEnd ? null : {
                start: editor.selectionStart, end: editor.selectionEnd,
                text: editor.value.slice(editor.selectionStart, editor.selectionEnd),
              },
            );
          }
        }}
      />
      <div className="editor-bottom">
        <span>
          {wordCount} từ{" "}
          {wordCount < minimumWords && (
            <span className="muted">· Dưới mốc {minimumWords} từ của đề</span>
          )}
        </span>
        {onAsk && <button className="text-link" onClick={onAsk}>Hỏi AI về đoạn này</button>}
        <span className="small muted">
          {locked ? "Đã chốt bản nộp" : "Bản nháp · Chưa chấm"}
        </span>
      </div>
    </section>
  );
}
