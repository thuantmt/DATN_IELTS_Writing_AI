import { useEffect, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  Clock3,
  Save,
  Send,
  Sparkles,
  Undo2,
} from "lucide-react";
import { useStore } from "../../shared/api/demoStore";
import { Badge, EnergyChart, Empty, Modal } from "../../shared/components/ui";
import { canOpenQuestion } from "../../shared/domain/rules";
import type { Mode, Version } from "../../shared/domain/types";
import { FeedbackPanel } from "../feedback/FeedbackPanel";
import { EssayEditor } from "./EssayEditor";
export default function Writer() {
  const { id = "q1" } = useParams();
  const [params] = useSearchParams();
  return <Editor key={id + "-" + params.get("mode")} id={id} />;
}
function Editor({ id }: { id: string }) {
  const { state, update, toast } = useStore();
  const [params] = useSearchParams();
  const q = state.questions.find((q) => q.id === id);
  const stored = state.drafts[id];
  const freshTest =
    params.get("mode") === "test" &&
    (stored?.mode !== "test" || stored?.locked);
  const saved = freshTest ? undefined : stored;
  const initialMode: Mode =
    params.get("mode") === "test" ? "test" : saved?.mode || "practice";
  const [mode, setMode] = useState<Mode>(initialMode);
  const [text, setText] = useState(saved?.text || "");
  const [outline, setOutline] = useState(saved?.outline || "");
  const [outlineOpen, setOutlineOpen] = useState(false);
  const [selection, setSelection] = useState("");
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [locked, setLocked] = useState(
    initialMode === "test" && saved?.mode !== "test" ? false : !!saved?.locked,
  );
  const [deadline, setDeadline] = useState(
    saved?.mode === "test" && saved.deadline
      ? saved.deadline
      : Date.now() + (q?.task === "Task 1" ? 20 : 40) * 60000,
  );
  const [remaining, setRemaining] = useState(
    Math.max(0, Math.ceil((deadline - Date.now()) / 1000)),
  );
  const editor = useRef<HTMLTextAreaElement>(null);
  const versions = state.versions.filter((v) => v.questionId === id);
  const latest =
    locked && !text.trim() ? undefined : versions[versions.length - 1];
  const context =
    locked && latest ? latest.id : `draft-${id}-${versions.length + 1}`;
  const feedbackLocked = mode === "test" && !locked;
  const messages = state.chats[context] || [];
  const count = text.trim().split(/\s+/).filter(Boolean).length;
  const access = canOpenQuestion(state, id);
  const latestDraft = useRef({
    questionId: id,
    text,
    outline,
    mode,
    locked,
    deadline,
    savedAt: new Date().toISOString(),
  });
  latestDraft.current = {
    questionId: id,
    text,
    outline,
    mode,
    locked,
    deadline,
    savedAt: new Date().toISOString(),
  };
  useEffect(
    () => () => {
      if (access) {
        const d = latestDraft.current;
        update((s) => ({ ...s, drafts: { ...s.drafts, [id]: d } }));
      }
    },
    [id, access],
  );
  useEffect(() => {
    if (!access) return;
    const timer = setTimeout(() => {
      update((s) => ({
        ...s,
        drafts: {
          ...s.drafts,
          [id]: {
            questionId: id,
            text,
            outline,
            mode,
            locked,
            deadline: mode === "test" ? deadline : undefined,
            savedAt: new Date().toISOString(),
          },
        },
      }));
    }, 700);
    return () => clearTimeout(timer);
  }, [text, outline, mode, locked, deadline, id, access]);
  useEffect(() => {
    if (mode !== "test" || locked) return;
    const timer = setInterval(
      () =>
        setRemaining(Math.max(0, Math.ceil((deadline - Date.now()) / 1000))),
      1000,
    );
    return () => clearInterval(timer);
  }, [mode, locked, deadline]);
  useEffect(() => {
    if (mode === "test" && remaining === 0 && !locked) {
      setLocked(true);
      if (text.trim()) submit();
      else toast("Hết giờ. Bài trống được ghi nhận chưa làm, không cấp điểm.");
    }
  }, [remaining, mode, locked]);
  function submit() {
    if (!text.trim()) {
      toast("Hãy viết bài trước khi nộp.");
      return;
    }
    if (locked && latest) {
      setConfirm(false);
      return;
    }
    setConfirm(false);
    setLocked(true);
    const version: Version = {
      id: "v-" + crypto.randomUUID(),
      essayId: "essay-" + id,
      questionId: id,
      number: versions.length + 1,
      text,
      mode,
      createdAt: new Date().toISOString(),
    };
    update((s) => ({
      ...s,
      versions: [...s.versions, version],
      drafts: {
        ...s.drafts,
        [id]: {
          questionId: id,
          text,
          outline,
          mode,
          locked: true,
          deadline,
          savedAt: new Date().toISOString(),
        },
      },
    }));
    toast("Đã lưu phiên bản. Kết quả AI bên dưới chỉ là mẫu giao diện.");
  }
  function demoEvaluate() {
    if (!latest) return;
    update((s) => ({
      ...s,
      versions: s.versions.map((v) =>
        v.id === latest.id
          ? {
              ...v,
              ai: {
                scores: [6, 6.5, 6, 6],
                note: "Kết quả mẫu để xem giao diện; không phải điểm chấm nội dung của bạn.",
                evidence: v.text.split(/[.!?]/)[0] || v.text.slice(0, 150),
                suggestion:
                  "Đây là vị trí hiển thị hướng dẫn cải thiện sau khi tích hợp dịch vụ AI thật.",
              },
            }
          : v,
      ),
    }));
  }
  function sendChat(selected?: string) {
    if (feedbackLocked) return;
    const query = selected ? `Góp ý cho đoạn: “${selected}”` : input.trim();
    if (!query) {
      toast("Nhập câu hỏi hoặc chọn một đoạn trong bài.");
      return;
    }
    const key = context;
    const quote = selected || text.slice(0, 160);
    setInput("");
    setBusy(true);
    const user = {
      id: crypto.randomUUID(),
      role: "user" as const,
      text: query,
    };
    update((s) => ({
      ...s,
      chats: { ...s.chats, [key]: [...(s.chats[key] || []), user] },
    }));
    window.setTimeout(() => {
      update((s) => ({
        ...s,
        chats: {
          ...s.chats,
          [key]: [
            ...(s.chats[key] || []),
            {
              id: crypto.randomUUID(),
              role: "assistant",
              text: `[Phản hồi mô phỏng]\nNgữ cảnh đã chọn: “${quote || "Chưa có đoạn viết"}”\n\nKhi kết nối AI, nhận xét sẽ dựa trên đề và phiên bản này. Trong lúc chờ, hãy tự kiểm tra: câu có một ý chính rõ ràng không? Ví dụ đã giải thích được luận điểm chưa?\n\nBạn có thể sửa đoạn ngay trong trình soạn thảo. Góp ý đoạn không tạo band toàn bài.`,
            },
          ],
        },
      }));
      setBusy(false);
    }, 650);
  }
  if (!q || !access)
    return (
      <Empty
        title="Đề chưa mở cho tài khoản này"
        description="Đề trong khóa cần ghi danh còn hiệu lực. Đề chưa xuất bản chưa thể làm bài mới."
        action={
          <Link className="button" to="/courses">
            Xem khóa luyện
          </Link>
        }
      />
    );

  const minimumWords = q.task === "Task 1" ? 150 : 250;
  const versionNumber = latest?.number || 1;
  const contextLabel = locked ? `V${versionNumber}` : "Bản nháp";

  return (
    <>
      <div className="writer-top">
        <Link className="text-link muted" to="/practice">
          <ArrowLeft size={16} /> Kho đề
        </Link>
        <div className="inline">
          <Badge tone="neutral">{q.task}</Badge>
          <span className="small">{q.type}</span>
        </div>
        <span className="save-state">
          <Check size={14} /> Lưu tự động trên trình duyệt
        </span>
      </div>
      <div className="writer-title">
        <h1>{q.title}</h1>
        <div className="inline">
          <Badge tone={mode === "test" ? "gold" : "green"}>
            {mode === "test" ? "Kiểm tra độc lập" : "Luyện có AI"}
          </Badge>
          {mode === "test" && (
            <span className="timer">
              <Clock3 size={16} />
              {Math.floor(remaining / 60)}:
              {String(remaining % 60).padStart(2, "0")}
            </span>
          )}
        </div>
      </div>
      <div className="writing-layout">
        <div className="writing-main">
          <section className="card prompt-card">
            <div className="section-title">
              <h3>Đề bài</h3>
              <span className="small muted">
                {`Ít nhất ${minimumWords} từ`}
              </span>
            </div>
            <p>{q.prompt}</p>
            {q.task === "Task 1" && <EnergyChart />}
            <small>{q.source}</small>
          </section>
          <EssayEditor
            editorRef={editor}
            text={text}
            outline={outline}
            outlineOpen={outlineOpen}
            locked={locked}
            versionNumber={versionNumber}
            wordCount={count}
            minimumWords={minimumWords}
            onTextChange={setText}
            onOutlineChange={setOutline}
            onToggleOutline={() => setOutlineOpen(!outlineOpen)}
            onSelectionChange={setSelection}
          />
          <div className="writer-actions">
            {locked ? (
              <button
                className="button secondary"
                onClick={() => {
                  setLocked(false);
                  setMode("practice");
                  setRemaining(2400);
                  setDeadline(Date.now() + 2400000);
                  toast(
                    "Bạn đang sửa bản nháp mới. Điểm của bản cũ được giữ riêng.",
                  );
                }}
              >
                <Undo2 size={16} />
                Viết lại thành V{versionNumber + 1}
              </button>
            ) : (
              <button
                className="button secondary"
                disabled={!selection || feedbackLocked}
                onClick={() => sendChat(selection)}
              >
                <Sparkles size={16} />
                Góp ý đoạn đã chọn
              </button>
            )}
            <button
              className="button"
              disabled={locked || !text.trim()}
              onClick={() => setConfirm(true)}
            >
              <Send size={16} />
              Nộp bài
            </button>
          </div>
          {locked && latest && (
            <section className="card result-card">
              <div className="section-title">
                <h3>Kết quả AI · V{latest.number}</h3>
                <Badge tone="gold">Mô phỏng</Badge>
              </div>
              {latest.ai ? (
                <>
                  <div className="score-grid">
                    {latest.ai.scores.map((score, i) => (
                      <div key={i}>
                        <strong>{score.toFixed(1)}</strong>
                        <span>
                          {
                            [
                              q.task === "Task 1" ? "TA" : "TR",
                              "CC",
                              "LR",
                              "GRA",
                            ][i]
                          }
                        </span>
                      </div>
                    ))}
                  </div>
                  <p>{latest.ai.note}</p>
                  <Link className="text-link" to="/reviews">
                    Gửi phiên bản này cho giảng viên{" "}
                    <ArrowLeft
                      size={15}
                      style={{ transform: "rotate(180deg)" }}
                    />
                  </Link>
                </>
              ) : (
                <>
                  <p>
                    Bản nộp đã được lưu. AI thật chưa được kết nối; bạn có thể
                    xem một bộ kết quả mẫu để kiểm tra giao diện.
                  </p>
                  <button className="button secondary" onClick={demoEvaluate}>
                    Xem kết quả AI mẫu
                  </button>
                </>
              )}
            </section>
          )}
        </div>
        <FeedbackPanel
          contextLabel={`Ngữ cảnh: ${q.task} · ${contextLabel}`}
          locked={feedbackLocked}
          messages={messages}
          busy={busy}
          input={input}
          canSuggestFeedback={Boolean(text.trim())}
          onInputChange={setInput}
          onSuggestFeedback={() => sendChat(selection || text.slice(0, 160))}
          onSend={sendChat}
        />
      </div>
      {confirm && (
        <Modal
          title="Chốt phiên bản bài viết?"
          onClose={() => setConfirm(false)}
        >
          <p>
            {q.task} · V{versions.length + 1} · {count} từ
          </p>
          {count < minimumWords && (
            <div className="notice warning">
              Bài chưa đạt số từ tối thiểu. Bạn vẫn có thể nộp để lưu phiên bản.
            </div>
          )}
          <p>
            Nội dung đã nộp sẽ được giữ nguyên. Sửa tiếp sẽ tạo phiên bản mới.
            Thao tác này không trừ lượt chấm giảng viên.
          </p>
          <div className="modal-actions">
            <button
              className="button secondary"
              onClick={() => setConfirm(false)}
            >
              Viết tiếp
            </button>
            <button className="button" onClick={submit}>
              <Save size={16} />
              Chốt bản nộp
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
