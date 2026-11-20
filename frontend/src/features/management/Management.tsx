import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  ShieldCheck,
  Users,
  FileCheck2,
  Settings2,
  BookOpen,
  Check,
} from "lucide-react";
import {
  Heading,
  Badge,
  Empty,
  Modal,
  DateLabel,
  SectionTitle,
} from "../../shared/components/ui";
import { useStore } from "../../shared/api/demoStore";
import { cancelReview } from "../../shared/domain/rules";
import { statusLabel } from "../reviews/Reviews";
import type {
  Feedback,
  Question,
  Review,
  Scores,
  Task
} from "../../shared/domain/types";
export function TeacherQueue() {
  const { state, update, toast } = useStore();
  const [selected, setSelected] = useState("");
  const [scores, setScores] = useState<Scores>([6, 6, 6, 6]);
  const [note, setNote] = useState("");
  const [evidence, setEvidence] = useState("");
  const [suggestion, setSuggestion] = useState("");
  const r = state.reviews.find((r) => r.id === selected);
  const v = state.versions.find((v) => v.id === r?.versionId);
  const q = state.questions.find((q) => q.id === v?.questionId);
  const queue = state.reviews.filter(
    (r) => r.teacher === "teacher-a" && r.status !== "cancelled",
  );
  function open(id: string) {
    const item = state.reviews.find((r) => r.id === id)!;
    setSelected(id);
    setNote(item.feedback?.note || "");
    setEvidence(item.feedback?.evidence || "");
    setSuggestion(item.feedback?.suggestion || "");
    setScores(item.feedback?.scores || [6, 6, 6, 6]);
  }
  function publish() {
    if (!r || !v) return;
    if (!note.trim() || !evidence.trim() || !suggestion.trim()) {
      toast("Cần đủ nhận xét, dẫn chứng và gợi ý sửa.");
      return;
    }
    if (!v.text.includes(evidence.trim())) {
      toast("Dẫn chứng phải trích nguyên văn từ phiên bản đang chấm.");
      return;
    }
    const feedback: Feedback = {
      scores,
      note,
      evidence: evidence.trim(),
      suggestion,
    };
    update((s) => ({
      ...s,
      reviews: s.reviews.map((x) =>
        x.id === r.id && x.status === "marking"
          ? { ...x, status: "returned", feedback }
          : x,
      ),
    }));
    setSelected("");
    toast("Đã công bố nhận xét. Người học có thể xem kết quả.");
  }
  return (
    <>
      <Heading
        eyebrow="KHÔNG GIAN GIẢNG VIÊN"
        title="Đọc kỹ. Góp ý rõ. Giúp người học tiến bộ."
        description="Nguyễn Hà · Phụ trách Task 1 & Task 2 · Chỉ hiển thị yêu cầu được phân công."
      />
      <div className="review-summary">
        {[
          ["waiting", "Chờ chấm"],
          ["marking", "Đang chấm"],
          ["returned", "Đã trả bài"],
        ].map(([id, label]) => (
          <div className="card" key={id}>
            <strong>{queue.filter((r) => r.status === id).length}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>
      <SectionTitle
        title="Hàng chờ chấm bài"
        action={<Badge tone="neutral">Lượt lẻ + Lượt khóa</Badge>}
      />
      {!queue.length ? (
        <Empty
          title="Chưa có bài được phân công"
          description="Để thử quy trình, chuyển sang Người học, nộp bài và gửi một phiên bản bằng lượt chấm."
        />
      ) : (
        <div className="card table-scroll">
          <table>
            <thead>
              <tr>
                <th>Người học / Bài viết</th>
                <th>Nguồn</th>
                <th>Hạn dự kiến</th>
                <th>Trạng thái</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {queue.map((r) => {
                const v = state.versions.find((v) => v.id === r.versionId)!;
                return (
                  <tr key={r.id}>
                    <td>
                      <strong>Minh Anh · V{v.number}</strong>
                      <small>
                        {
                          state.questions.find((q) => q.id === v.questionId)
                            ?.title
                        }
                      </small>
                    </td>
                    <td>{r.source === "single" ? "Lượt lẻ" : "Lượt khóa"}</td>
                    <td>
                      <DateLabel date={r.dueAt} />
                    </td>
                    <td>
                      <Badge tone={r.status === "waiting" ? "gold" : "green"}>
                        {statusLabel[r.status]}
                      </Badge>
                    </td>
                    <td>
                      <button className="text-link" onClick={() => open(r.id)}>
                        {r.status === "returned"
                          ? "Xem kết quả"
                          : "Mở bài chấm"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {r && v && (
        <Modal
          title={`${q?.task} · V${v.number} · Minh Anh`}
          onClose={() => setSelected("")}
        >
          <p className="muted">{q?.prompt}</p>
          <div className="review-essay">{v.text}</div>
          {r.status === "waiting" ? (
            <div className="modal-actions">
              <button
                className="button"
                onClick={() =>
                  update((s) => ({
                    ...s,
                    reviews: s.reviews.map((x) =>
                      x.id === r.id ? { ...x, status: "marking" } : x,
                    ),
                  }))
                }
              >
                Nhận bài và bắt đầu chấm
              </button>
            </div>
          ) : (
            <>
              <div className="grading-grid">
                {scores.map((n, i) => (
                  <label className="field" key={i}>
                    {
                      [
                        q?.task === "Task 1"
                          ? "Task Achievement"
                          : "Task Response",
                        "Coherence & Cohesion",
                        "Lexical Resource",
                        "Grammar",
                      ][i]
                    }
                    <select
                      disabled={r.status === "returned"}
                      value={n}
                      onChange={(e) =>
                        setScores(
                          scores.map((x, j) =>
                            j === i ? Number(e.target.value) : x,
                          ) as Scores,
                        )
                      }
                    >
                      {Array.from({ length: 19 }, (_, i) => i / 2).map((n) => (
                        <option key={n}>{n}</option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>
              <label className="field">
                Nhận xét có căn cứ
                <textarea
                  value={note}
                  disabled={r.status === "returned"}
                  onChange={(e) => setNote(e.target.value)}
                />
              </label>
              <label className="field">
                Dẫn chứng nguyên văn
                <textarea
                  value={evidence}
                  disabled={r.status === "returned"}
                  onChange={(e) => setEvidence(e.target.value)}
                />
              </label>
              <label className="field">
                Gợi ý cải thiện
                <textarea
                  value={suggestion}
                  disabled={r.status === "returned"}
                  onChange={(e) => setSuggestion(e.target.value)}
                />
              </label>
              {r.status !== "returned" && (
                <button className="button full" onClick={publish}>
                  Công bố và trả bài
                </button>
              )}
              <p className="small muted">
                Điểm giảng viên không ghi đè điểm AI. Đây là chấm bài dịch vụ,
                không phải bộ đánh giá độ tin cậy AI.
              </p>
            </>
          )}
        </Modal>
      )}
    </>
  );
}
export function TeacherGroup() {
  const { state, update, toast } = useStore();
  const [edit, setEdit] = useState("");
  const [due, setDue] = useState("");
  return (
    <>
      <Heading
        eyebrow="NHÓM KHÓA PHỤ TRÁCH"
        title="Writing Foundation · WF-01"
        description="Theo dõi bài tuần. Việc nộp bài và việc yêu cầu chấm được quản lý riêng."
      />
      <div className="review-summary">
        <div className="card">
          <strong>{state.enrollment ? 1 : 0}</strong>
          <span>Học viên ghi danh</span>
        </div>
        <div className="card">
          <strong>{state.assignments.length}</strong>
          <span>Bài theo lộ trình</span>
        </div>
        <div className="card">
          <strong>{state.assignments.filter((a) => a.versionId).length}</strong>
          <span>Bài đã nộp</span>
        </div>
      </div>
      <div className="card table-scroll">
        <table>
          <thead>
            <tr>
              <th>Bài tuần</th>
              <th>Hạn nộp</th>
              <th>Minh Anh</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {state.assignments.map((a) => (
              <tr key={a.id}>
                <td>
                  <strong>{a.title}</strong>
                  <small>
                    {state.questions.find((q) => q.id === a.questionId)?.title}
                  </small>
                </td>
                <td>
                  <DateLabel date={a.dueAt} />
                </td>
                <td>
                  <Badge tone={a.versionId ? "green" : "neutral"}>
                    {a.versionId
                      ? "Đã nộp"
                      : state.enrollment
                        ? "Chưa nộp"
                        : "Chưa ghi danh"}
                  </Badge>
                </td>
                <td>
                  <button
                    className="text-link"
                    onClick={() => {
                      setEdit(a.id);
                      setDue(a.dueAt.slice(0, 10));
                    }}
                  >
                    Đổi hạn nộp
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="notice">
        <Users size={18} />
        Chỉ thống kê bài nhóm. Bài tự luyện riêng của học viên không xuất hiện
        tại đây.
      </div>
      {edit && (
        <Modal title="Điều chỉnh hạn nộp bài tuần" onClose={() => setEdit("")}>
          <label className="field">
            Ngày hết hạn
            <input
              type="date"
              value={due}
              onChange={(e) => setDue(e.target.value)}
            />
          </label>
          <button
            className="button"
            disabled={!due}
            onClick={() => {
              update((s) => ({
                ...s,
                assignments: s.assignments.map((a) =>
                  a.id === edit
                    ? { ...a, dueAt: new Date(due + "T23:59:59").toISOString() }
                    : a,
                ),
              }));
              setEdit("");
              toast("Đã cập nhật hạn nộp bài tuần.");
            }}
          >
            Lưu thay đổi
          </button>
        </Modal>
      )}
    </>
  );
}
export function Content({ admin = false }: { admin?: boolean }) {
  const { state, update, toast } = useStore();
  const [create, setCreate] = useState(false);
  const [title, setTitle] = useState("");
  const [prompt, setPrompt] = useState("");
  const [task, setTask] = useState<Task>("Task 2");
  const [source, setSource] = useState("");
  const [view, setView] = useState<Question | null>(null);
  function change(q: Question, status: Question["status"]) {
    if (status === "approved" && q.author === "teacher-a") {
      toast("Tác giả không thể phản biện đề của chính mình.");
      return;
    }
    if (
      status === "published" &&
      (!q.reviewedBy || q.reviewedBy === q.author || !q.source.trim())
    ) {
      toast("Đề cần phản biện độc lập và nguồn trước khi xuất bản.");
      return;
    }
    update((s) => ({
      ...s,
      questions: s.questions.map((x) =>
        x.id === q.id
          ? {
              ...x,
              status,
              ...(status === "approved" ? { reviewedBy: "teacher-a" } : {}),
            }
          : x,
      ),
    }));
    toast("Đã cập nhật trạng thái đề trong demo.");
  }
  return (
    <>
      <Heading
        eyebrow={admin ? "ĐIỀU PHỐI NỘI DUNG" : "BIÊN SOẠN & PHẢN BIỆN"}
        title="Kho đề có chất lượng bắt đầu từ đây."
        description={
          admin
            ? "Xuất bản phiên bản đã được phản biện độc lập và có nguồn."
            : "Tài khoản Nguyễn Hà · Soạn đề và phản biện đề của giảng viên khác."
        }
        action={
          !admin && (
            <button className="button" onClick={() => setCreate(true)}>
              <Plus size={17} />
              Soạn đề
            </button>
          )
        }
      />
      <div className="card table-scroll">
        <table>
          <thead>
            <tr>
              <th>Đề luyện</th>
              <th>Tác giả</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {state.questions.map((q) => (
              <tr key={q.id}>
                <td>
                  <button className="text-link" onClick={() => setView(q)}>
                    {q.title}
                  </button>
                  <small>
                    {q.task} · {q.type}
                  </small>
                </td>
                <td>{q.author === "teacher-a" ? "Nguyễn Hà" : "Trần Minh"}</td>
                <td>
                  <Badge
                    tone={
                      q.status === "published"
                        ? "green"
                        : q.status === "approved"
                          ? "blue"
                          : "gold"
                    }
                  >
                    {
                      {
                        published: "Đã xuất bản",
                        approved: "Chờ xuất bản",
                        review: "Chờ phản biện",
                        draft: "Bản nháp",
                      }[q.status]
                    }
                  </Badge>
                </td>
                <td>
                  {admin ? (
                    q.status === "approved" ? (
                      <button
                        className="text-link"
                        onClick={() => change(q, "published")}
                      >
                        Xuất bản
                      </button>
                    ) : q.status === "published" ? (
                      <button
                        className="text-link danger"
                        onClick={() => change(q, "approved")}
                      >
                        Ẩn đề
                      </button>
                    ) : (
                      <span className="small muted">Chờ học thuật</span>
                    )
                  ) : q.status === "draft" && q.author === "teacher-a" ? (
                    <button
                      className="text-link"
                      onClick={() => change(q, "review")}
                    >
                      Gửi phản biện
                    </button>
                  ) : q.status === "review" && q.author !== "teacher-a" ? (
                    <button
                      className="text-link"
                      onClick={() => change(q, "approved")}
                    >
                      Duyệt học thuật
                    </button>
                  ) : (
                    <span className="small muted">
                      {q.status === "review"
                        ? "Giảng viên khác phản biện"
                        : "Xem nội dung"}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {create && (
        <Modal title="Soạn đề luyện mới" onClose={() => setCreate(false)}>
          <label className="field">
            Tiêu đề
            <input value={title} onChange={(e) => setTitle(e.target.value)} />
          </label>
          <label className="field">
            Task
            <select
              value={task}
              onChange={(e) => setTask(e.target.value as Task)}
            >
              <option>Task 2</option>
              <option>Task 1</option>
            </select>
          </label>
          {task === "Task 1" && (
            <div className="notice warning">
              Nhập hình và bảng dữ liệu Task 1 sẽ được bổ sung ở backend. Hiện
              chỉ tạo được nháp Task 2; Task 1 dùng đề biểu đồ mẫu.
            </div>
          )}
          <label className="field">
            Đề bài
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
          </label>
          <label className="field">
            Nguồn và quyền sử dụng
            <input
              placeholder="Ví dụ: Tự biên soạn"
              value={source}
              onChange={(e) => setSource(e.target.value)}
            />
          </label>
          <button
            className="button full"
            disabled={
              !title.trim() ||
              !prompt.trim() ||
              !source.trim() ||
              task === "Task 1"
            }
            onClick={() => {
              update((s) => ({
                ...s,
                questions: [
                  ...s.questions,
                  {
                    id: "q-" + crypto.randomUUID(),
                    title,
                    prompt,
                    task,
                    type: "Opinion",
                    topic: "Xã hội",
                    source,
                    status: "draft",
                    author: "teacher-a",
                    premium: false,
                  },
                ],
              }));
              setCreate(false);
              setTitle("");
              setPrompt("");
              setSource("");
              toast(
                "Đã lưu nháp. Tác giả cần gửi phản biện trước khi xuất bản.",
              );
            }}
          >
            Lưu bản nháp
          </button>
        </Modal>
      )}
      {view && (
        <Modal title={view.title} onClose={() => setView(null)}>
          <Badge tone="neutral">{view.task}</Badge>
          <p>{view.prompt}</p>
          <p className="small muted">Nguồn: {view.source}</p>
          <p className="small muted">
            Người phản biện:{" "}
            {state.users.find((u) => u.id === view.reviewedBy)?.name ||
              "Chưa có"}
          </p>
        </Modal>
      )}
    </>
  );
}
export function AdminOverview() {
  const { state } = useStore();
  return (
    <>
      <Heading
        eyebrow="QUẢN TRỊ HỆ THỐNG"
        title="Vận hành gọn gàng. Quyền lợi rõ ràng."
        description="Tổng quan dữ liệu demo trên trình duyệt này."
      />
      <div className="stats-grid">
        {[
          [Users, state.users.length, "Tài khoản"],
          [
            BookOpen,
            state.questions.filter((q) => q.status === "published").length,
            "Đề đã xuất bản",
          ],
          [FileCheck2, state.reviews.length, "Yêu cầu chấm"],
          [
            ShieldCheck,
            state.orders.filter((o) => o.status === "success").length,
            "Đơn thành công",
          ],
        ].map(([Icon, n, label], i) => {
          const I = Icon as typeof Users;
          return (
            <div className="card stat" key={i}>
              <div className="stat-top">
                <span>{String(label)}</span>
                <I size={20} />
              </div>
              <strong>{Number(n)}</strong>
              <p>Trong dữ liệu demo hiện tại</p>
            </div>
          );
        })}
      </div>
      <div className="two-columns">
        <div className="card">
          <SectionTitle title="Cần chú ý" />
          <Link className="action-row" to="/admin/content">
            <span>Đề chờ xuất bản</span>
            <Badge>
              {state.questions.filter((q) => q.status === "approved").length}
            </Badge>
          </Link>
          <Link className="action-row" to="/admin/reviews">
            <span>Yêu cầu đang xử lý</span>
            <Badge tone="gold">
              {
                state.reviews.filter((r) =>
                  ["waiting", "marking"].includes(r.status),
                ).length
              }
            </Badge>
          </Link>
          <Link className="action-row" to="/admin/support">
            <span>Phiếu báo lỗi chưa xử lý</span>
            <Badge tone="neutral">
              {state.tickets.filter((t) => t.status === "open").length}
            </Badge>
          </Link>
        </div>
        <div className="card">
          <SectionTitle title="Trạng thái tích hợp" />
          <div className="metric-row">
            <span>AI</span>
            <Badge tone="gold">Chưa kết nối</Badge>
          </div>
          <div className="metric-row">
            <span>Thanh toán</span>
            <Badge tone="neutral">Mô phỏng</Badge>
          </div>
          <div className="metric-row">
            <span>Dữ liệu</span>
            <span>LocalStorage</span>
          </div>
          <p className="small muted">
            Chưa có dữ liệu chi phí API, độ trễ hoặc độ chính xác AI để báo cáo.
          </p>
        </div>
      </div>
    </>
  );
}
export function AdminUsers() {
  const { state, update, toast } = useStore();
  return (
    <>
      <Heading
        eyebrow="TÀI KHOẢN & QUYỀN"
        title="Ba vai trò. Phạm vi rõ ràng."
        description="Mua lượt và mua khóa thay đổi quyền lợi người học, không tạo vai trò mới."
      />
      <div className="card table-scroll">
        <table>
          <thead>
            <tr>
              <th>Tài khoản</th>
              <th>Vai trò</th>
              <th>Phạm vi demo</th>
              <th>Trạng thái</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {state.users.map((u) => (
              <tr key={u.id}>
                <td>
                  <strong>{u.name}</strong>
                  <small>{u.id}</small>
                </td>
                <td>
                  {
                    {
                      learner: "Người học",
                      teacher: "Giảng viên",
                      admin: "Quản trị viên",
                    }[u.role]
                  }
                </td>
                <td>
                  {u.role === "teacher"
                    ? "Task 1 + Task 2"
                    : u.role === "learner"
                      ? "Bài của mình"
                      : "Vận hành"}
                </td>
                <td>
                  <Badge tone={u.active ? "green" : "red"}>
                    {u.active ? "Hoạt động" : "Đã khóa"}
                  </Badge>
                </td>
                <td>
                  <button
                    className="text-link"
                    disabled={u.role === "admin"}
                    onClick={() => {
                      update((s) => ({
                        ...s,
                        users: s.users.map((x) =>
                          x.id === u.id ? { ...x, active: !x.active } : x,
                        ),
                      }));
                      toast(
                        "Đã đổi trạng thái demo. Phân quyền thật cần được kiểm tra ở backend.",
                      );
                    }}
                  >
                    {u.active ? "Khóa" : "Mở khóa"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="notice">
        Không khóa admin hoạt động cuối cùng. Bộ chuyển vai trò trên bản giao
        diện là công cụ xem thử, không phải hệ thống đăng nhập.
      </div>
    </>
  );
}
export function AdminReviews() {
  const { state, update, toast } = useStore();
  const [selected, setSelected] = useState<Review | null>(null);
  const [reason, setReason] = useState("");
  return (
    <>
      <Heading
        eyebrow="ĐIỀU PHỐI CHẤM BÀI"
        title="Giữ đúng lời hẹn với người học."
        description="Đổi người chấm giữ nguyên yêu cầu. Chỉ hủy và hoàn lượt khi hệ thống không thể bố trí người chấm."
      />
      {!state.reviews.length ? (
        <Empty
          title="Chưa có yêu cầu chấm"
          description="Yêu cầu do người học gửi sẽ xuất hiện tại đây."
        />
      ) : (
        <div className="card table-scroll">
          <table>
            <thead>
              <tr>
                <th>Yêu cầu</th>
                <th>Trạng thái</th>
                <th>Giảng viên</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {state.reviews.map((r) => (
                <tr key={r.id}>
                  <td>
                    {
                      state.questions.find(
                        (q) =>
                          q.id ===
                          state.versions.find((v) => v.id === r.versionId)
                            ?.questionId,
                      )?.title
                    }
                    <small>
                      {r.source === "single" ? "Lượt lẻ" : "Lượt khóa"}
                    </small>
                  </td>
                  <td>
                    <Badge tone={r.status === "cancelled" ? "red" : "neutral"}>
                      {statusLabel[r.status]}
                    </Badge>
                  </td>
                  <td>
                    <select
                      aria-label="Giảng viên chấm"
                      value={r.teacher}
                      disabled={["returned", "cancelled"].includes(r.status)}
                      onChange={(e) =>
                        update((s) => ({
                          ...s,
                          reviews: s.reviews.map((x) =>
                            x.id === r.id
                              ? { ...x, teacher: e.target.value }
                              : x,
                          ),
                        }))
                      }
                    >
                      {state.users
                        .filter((u) => u.role === "teacher" && u.active)
                        .map((u) => (
                          <option key={u.id} value={u.id}>
                            {u.name}
                          </option>
                        ))}
                    </select>
                  </td>
                  <td>
                    <button
                      className="text-link danger"
                      disabled={["returned", "cancelled"].includes(r.status)}
                      onClick={() => {
                        setSelected(r);
                        setReason("");
                      }}
                    >
                      Hủy & hoàn lượt
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {selected && (
        <Modal
          title="Hủy yêu cầu và hoàn 1 lượt?"
          onClose={() => setSelected(null)}
        >
          <p>
            Chỉ dùng khi không bố trí được giảng viên. Hoàn lại đúng nguồn lượt;
            khóa hết hạn không được mở lại.
          </p>
          <label className="field">
            Lý do hủy
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </label>
          <button
            className="button danger-button"
            disabled={!reason.trim()}
            onClick={() => {
              update((s) => cancelReview(s, selected.id, reason));
              setSelected(null);
              toast("Đã hủy và hoàn một lượt về nguồn ban đầu.");
            }}
          >
            Xác nhận hủy và hoàn lượt
          </button>
        </Modal>
      )}
    </>
  );
}
export function Settings() {
  const { state, update, toast, reset } = useStore();
  const [days, setDays] = useState(state.config.courseDays);
  const [credits, setCredits] = useState(state.config.courseCredits);
  const [showReset, setShowReset] = useState(false);
  return (
    <>
      <Heading
        eyebrow="CẤU HÌNH SẢN PHẨM"
        title="Công bố quyền lợi trước khi ghi danh."
        description="Cấu hình mới áp dụng cho đơn phát sinh sau khi lưu. Không sửa quyền đã cấp của học viên."
      />
      <div className="two-columns">
        <div className="card">
          <SectionTitle title="Writing Foundation · Task 2" />
          <label className="field">
            Thời hạn khóa (ngày)
            <input
              type="number"
              min="28"
              max="90"
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
            />
          </label>
          <label className="field">
            Số lượt chấm trong khóa
            <input
              type="number"
              min="1"
              max="10"
              value={credits}
              onChange={(e) => setCredits(Number(e.target.value))}
            />
          </label>
          <p>
            Nhóm WF-01 · Giảng viên Nguyễn Hà
            <br />4 bài theo tuần · Không thu tiền thật
          </p>
          <button
            className="button"
            disabled={
              !Number.isInteger(days) ||
              days < 28 ||
              days > 90 ||
              !Number.isInteger(credits) ||
              credits < 1 ||
              credits > 10
            }
            onClick={() => {
              update((s) => ({
                ...s,
                config: {
                  ...s.config,
                  courseDays: days,
                  courseCredits: credits,
                },
              }));
              toast("Đã lưu quyền lợi cho đơn mới.");
            }}
          >
            Lưu cấu hình
          </button>
        </div>
        <div className="card">
          <Settings2 size={26} />
          <h2>Tích hợp AI</h2>
          <Badge tone="gold">Mô phỏng · {state.config.aiVersion}</Badge>
          <p>
            Chưa sử dụng API thật. Khóa API và phiên bản prompt sẽ được quản lý
            ở máy chủ khi triển khai backend.
          </p>
          <p className="small muted">
            Không nhập khóa API vào giao diện hoặc mã frontend.
          </p>
        </div>
      </div>
      <div className="card reset-card">
        <div>
          <h3>Khôi phục dữ liệu bản demo</h3>
          <p>
            Xóa bài viết và thao tác thử trên trình duyệt này, trở về dữ liệu
            ban đầu.
          </p>
        </div>
        <button className="button secondary" onClick={() => setShowReset(true)}>
          Khôi phục demo
        </button>
      </div>
      {showReset && (
        <Modal
          title="Khôi phục toàn bộ dữ liệu demo?"
          onClose={() => setShowReset(false)}
        >
          <p>
            Bài viết, đơn, lượt chấm và nhận xét bạn nhập trong bản demo này sẽ
            bị xóa.
          </p>
          <div className="modal-actions">
            <button
              className="button secondary"
              onClick={() => setShowReset(false)}
            >
              Giữ dữ liệu
            </button>
            <button
              className="button danger-button"
              onClick={() => {
                reset();
                setShowReset(false);
              }}
            >
              Xóa dữ liệu thử
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
export function Support({ admin = false }: { admin?: boolean }) {
  const { state, update, toast } = useStore();
  const [text, setText] = useState("");
  return (
    <>
      <Heading
        eyebrow="HỖ TRỢ"
        title={
          admin
            ? "Phiếu báo lỗi hệ thống"
            : "Có điều gì đang cản trở buổi luyện?"
        }
        description="Báo lỗi kỹ thuật hoặc nội dung đề. Không trừ lượt và không tạo yêu cầu chấm bài."
      />
      {!admin && (
        <form
          className="card support-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (!text.trim()) return;
            update((s) => ({
              ...s,
              tickets: [
                {
                  id: "TK-" + crypto.randomUUID().slice(0, 6),
                  text,
                  status: "open",
                },
                ...s.tickets,
              ],
            }));
            setText("");
            toast("Đã ghi nhận phiếu báo lỗi demo.");
          }}
        >
          <label className="field">
            Mô tả vấn đề
            <textarea
              placeholder="Trang nào gặp lỗi? Bạn đã làm gì trước đó?"
              value={text}
              onChange={(e) => setText(e.target.value)}
              required
            />
          </label>
          <button className="button">Gửi báo lỗi miễn phí</button>
        </form>
      )}
      <SectionTitle title="Danh sách phiếu" />
      {!state.tickets.length ? (
        <Empty
          title="Chưa có phiếu báo lỗi"
          description="Các phiếu được ghi nhận sẽ hiển thị tại đây."
        />
      ) : (
        state.tickets.map((t) => (
          <div className="card ticket" key={t.id}>
            <div>
              <Badge tone={t.status === "open" ? "gold" : "green"}>
                {t.status === "open" ? "Chờ xử lý" : "Đã xử lý"}
              </Badge>
              <span className="small muted"> {t.id}</span>
              <p>{t.text}</p>
            </div>
            {admin && t.status === "open" && (
              <button
                className="button secondary"
                onClick={() =>
                  update((s) => ({
                    ...s,
                    tickets: s.tickets.map((x) =>
                      x.id === t.id ? { ...x, status: "resolved" } : x,
                    ),
                  }))
                }
              >
                <Check size={16} />
                Đánh dấu đã xử lý
              </button>
            )}
          </div>
        ))
      )}
    </>
  );
}
