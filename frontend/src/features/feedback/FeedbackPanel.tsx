import { LockKeyhole, MessageSquare, Send, Sparkles } from "lucide-react";
import type { Message } from "../../shared/domain/types";

type FeedbackPanelProps = {
  contextLabel: string;
  locked: boolean;
  messages: readonly Message[];
  busy: boolean;
  input: string;
  canSuggestFeedback: boolean;
  onInputChange: (input: string) => void;
  onSuggestFeedback: () => void;
  onSend: () => void;
};

export function FeedbackPanel({
  contextLabel,
  locked,
  messages,
  busy,
  input,
  canSuggestFeedback,
  onInputChange,
  onSuggestFeedback,
  onSend,
}: FeedbackPanelProps) {
  return (
    <aside className="card chat-panel">
      <div className="chat-heading">
        <span className="small-icon">
          <Sparkles size={20} />
        </span>
        <div>
          <h3>Trợ lý viết của bạn</h3>
          <span className="small muted">AI hội thoại · Bản demo</span>
        </div>
        <span className="status-dot" />
      </div>
      <div className="chat-context">{contextLabel}</div>
      {locked ? (
        <div className="chat-locked">
          <LockKeyhole size={30} />
          <h3>Tập trung vào khả năng của bạn</h3>
          <p>
            Trợ giúp AI được khóa trong phiên kiểm tra. Bạn có thể xem phản
            hồi sau khi nộp bài.
          </p>
          <small>Đồng hồ bản demo chạy trên trình duyệt.</small>
        </div>
      ) : (
        <>
          <div className="chat-messages">
            {!messages.length && (
              <div className="welcome-message">
                <div className="ai-avatar">
                  <Sparkles size={20} />
                </div>
                <h3>Cùng làm rõ ý tưởng nhé.</h3>
                <p>
                  Chọn một đoạn trong bài để nhận góp ý, hoặc đặt câu hỏi về
                  cách phát triển luận điểm.
                </p>
                <div className="chat-hint">
                  <MessageSquare size={17} />
                  <span>Nhận xét luôn gắn với đúng bài và phiên bản.</span>
                </div>
                <small>
                  Phản hồi ở bản này được mô phỏng, chưa gọi mô hình AI.
                </small>
              </div>
            )}
            {messages.map((m) => (
              <div key={m.id} className={"chat-bubble " + m.role}>
                {m.text}
              </div>
            ))}
            {busy && (
              <p role="status" className="muted">
                Đang chuẩn bị phản hồi mẫu…
              </p>
            )}
          </div>
          <div className="chat-suggestions">
            <button
              onClick={onSuggestFeedback}
              disabled={!canSuggestFeedback || busy}
            >
              Góp ý cách diễn đạt
            </button>
            <button
              onClick={() =>
                onInputChange("Làm sao phát triển luận điểm rõ hơn?")
              }
            >
              Phát triển luận điểm
            </button>
          </div>
          <form
            className="chat-input"
            onSubmit={(e) => {
              e.preventDefault();
              onSend();
            }}
          >
            <input
              aria-label="Câu hỏi cho AI"
              placeholder="Bạn muốn cải thiện điều gì?"
              value={input}
              onChange={(e) => onInputChange(e.target.value)}
            />
            <button
              aria-label="Gửi câu hỏi"
              disabled={busy || !input.trim()}
            >
              <Send size={17} />
            </button>
          </form>
          <p className="chat-disclaimer">
            AI hỗ trợ học tập. Bạn là người viết bài.
          </p>
        </>
      )}
    </aside>
  );
}
