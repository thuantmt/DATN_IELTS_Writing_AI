import { useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Clock3, FileCheck2 } from "lucide-react";
import {
  Heading,
  Badge,
  Modal,
  Empty,
  DateLabel
} from "../../shared/components/ui";
import { useStore } from "../../shared/api/demoStore";
import { requestReview, activeCourse } from "../../shared/domain/rules";
import type { Review } from "../../shared/domain/types";
export const statusLabel = {
  waiting: "Chờ chấm",
  marking: "Đang chấm",
  returned: "Đã trả bài",
  cancelled: "Đã hủy · Đã hoàn lượt",
};
export default function Reviews() {
  const { state, update, toast } = useStore();
  const [modal, setModal] = useState(false);
  const [version, setVersion] = useState("");
  const [source, setSource] = useState<"single" | "course">("single");
  const [filter, setFilter] = useState("all");
  const [view, setView] = useState<Review | null>(null);
  const available = state.versions.filter(
    (v) =>
      !state.reviews.some(
        (r) => r.versionId === v.id && r.status !== "cancelled",
      ),
  );
  const validCourse = activeCourse(state) && !!state.enrollment?.credits;
  const selected = state.versions.find((v) => v.id === version);
  const selectedTask = state.questions.find(
    (q) => q.id === selected?.questionId,
  )?.task;
  const canSend =
    !!version &&
    (source === "single"
      ? state.singleCredits > 0
      : validCourse && selectedTask === "Task 2");
  function send() {
    if (!canSend) return;
    update((s) => requestReview(s, version, source));
    setModal(false);
    toast("Đã tạo yêu cầu và trừ 1 lượt trong dữ liệu demo.");
  }
  return (
    <>
      <Heading
        eyebrow="PHẢN HỒI TỪ GIẢNG VIÊN"
        title="Một góc nhìn khác cho bài viết của bạn."
        description="Theo dõi đúng phiên bản, đúng người chấm và thời gian trả dự kiến."
        action={
          <button
            className="button"
            onClick={() => {
              setVersion(available[0]?.id || "");
              setModal(true);
            }}
          >
            <Plus size={17} />
            Gửi bài chấm
          </button>
        }
      />
      <div className="review-summary">
        <div className="card">
          <strong>{state.singleCredits}</strong>
          <span>Lượt lẻ còn lại</span>
        </div>
        <div className="card">
          <strong>{activeCourse(state) ? state.enrollment?.credits : 0}</strong>
          <span>Lượt khóa còn hiệu lực</span>
        </div>
        <div className="card">
          <strong>
            {
              state.reviews.filter(
                (r) => r.status === "waiting" || r.status === "marking",
              ).length
            }
          </strong>
          <span>Bài đang chờ phản hồi</span>
        </div>
      </div>
      <div className="toolbar">
        <div className="tabs">
          {[
            ["all", "Tất cả"],
            ["waiting", "Chờ chấm"],
            ["marking", "Đang chấm"],
            ["returned", "Đã trả bài"],
          ].map(([id, label]) => (
            <button
              key={id}
              className={filter === id ? "selected" : ""}
              onClick={() => setFilter(id)}
            >
              {label}
            </button>
          ))}
        </div>
        <Link className="text-link" to="/courses">
          Mua thêm lượt →
        </Link>
      </div>
      {!state.reviews.filter((r) => filter === "all" || r.status === filter)
        .length ? (
        <Empty
          title="Chưa có bài trong danh sách này"
          description="Nộp một phiên bản bài viết, sau đó chọn Gửi bài chấm. Một lượt chỉ dùng cho một phiên bản của một Task."
          action={
            <Link className="button secondary" to="/practice">
              Chọn đề luyện
            </Link>
          }
        />
      ) : (
        <div className="card table-scroll">
          <table>
            <thead>
              <tr>
                <th>Bài viết</th>
                <th>Nguồn lượt</th>
                <th>Trạng thái</th>
                <th>Hạn trả dự kiến</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {state.reviews
                .filter((r) => filter === "all" || r.status === filter)
                .map((r) => {
                  const v = state.versions.find((v) => v.id === r.versionId)!;
                  const q = state.questions.find((q) => q.id === v.questionId)!;
                  return (
                    <tr key={r.id}>
                      <td>
                        <strong>{q.title}</strong>
                        <small>
                          {q.task} · V{v.number} ·{" "}
                          {state.users.find((u) => u.id === r.teacher)?.name}
                        </small>
                      </td>
                      <td>{r.source === "single" ? "Lượt lẻ" : "Lượt khóa"}</td>
                      <td>
                        <Badge
                          tone={
                            r.status === "waiting"
                              ? "gold"
                              : r.status === "cancelled"
                                ? "red"
                                : "green"
                          }
                        >
                          {statusLabel[r.status]}
                        </Badge>
                      </td>
                      <td>
                        <DateLabel date={r.dueAt} />
                        {Date.parse(r.dueAt) < Date.now() &&
                          ["waiting", "marking"].includes(r.status) && (
                            <small className="danger">Quá hạn dự kiến</small>
                          )}
                      </td>
                      <td>
                        <button
                          className="text-link"
                          onClick={() => setView(r)}
                        >
                          Chi tiết
                        </button>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      )}
      <div className="notice">
        <Clock3 size={18} />
        Bài gửi trước khi khóa hết hạn vẫn được trả. Điểm giảng viên được lưu
        riêng với điểm AI.
      </div>
      {modal && (
        <Modal
          title="Gửi một phiên bản cho giảng viên"
          onClose={() => setModal(false)}
        >
          {!available.length ? (
            <Empty
              title="Chưa có phiên bản để gửi"
              description="Hãy nộp một bài mới, hoặc tạo bản sửa chưa gửi giảng viên."
              action={
                <Link
                  className="button"
                  to="/practice"
                  onClick={() => setModal(false)}
                >
                  Luyện viết
                </Link>
              }
            />
          ) : (
            <>
              <label className="field">
                Phiên bản bài viết
                <select
                  value={version}
                  onChange={(e) => setVersion(e.target.value)}
                >
                  {available.map((v) => (
                    <option key={v.id} value={v.id}>
                      {
                        state.questions.find((q) => q.id === v.questionId)
                          ?.title
                      }{" "}
                      · V{v.number}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                Nguồn lượt
                <select
                  value={source}
                  onChange={(e) =>
                    setSource(e.target.value as "single" | "course")
                  }
                >
                  <option value="single">
                    Lượt lẻ · Còn {state.singleCredits}
                  </option>
                  <option value="course">
                    Lượt khóa Task 2 · Còn{" "}
                    {activeCourse(state) ? state.enrollment?.credits : 0}
                  </option>
                </select>
              </label>
              <div className="notice">
                <FileCheck2 size={19} />
                <span>
                  {selectedTask} · V{selected?.number} · Giảng viên Nguyễn Hà
                  <br />
                  Dự kiến trả trong 48 giờ. Xác nhận sẽ dùng 1 lượt.
                </span>
              </div>
              {!canSend && (
                <p className="danger">
                  Nguồn lượt chưa đủ hoặc không phù hợp với Task / thời hạn
                  khóa.
                </p>
              )}
              <div className="modal-actions">
                <button
                  className="button secondary"
                  onClick={() => setModal(false)}
                >
                  Quay lại
                </button>
                <button className="button" disabled={!canSend} onClick={send}>
                  Xác nhận gửi · 1 lượt
                </button>
              </div>
            </>
          )}
        </Modal>
      )}
      {view && (
        <Modal title="Chi tiết yêu cầu chấm" onClose={() => setView(null)}>
          <Badge>{statusLabel[view.status]}</Badge>
          <p>
            Giảng viên: {state.users.find((u) => u.id === view.teacher)?.name} ·
            Hạn dự kiến: <DateLabel date={view.dueAt} />
          </p>
          {view.feedback ? (
            <>
              <h3>Điểm giảng viên</h3>
              <div className="score-grid">
                {view.feedback.scores.map((n, i) => (
                  <div key={i}>
                    <strong>{n}</strong>
                    <span>{["TA / TR", "CC", "LR", "GRA"][i]}</span>
                  </div>
                ))}
              </div>
              <p>{view.feedback.note}</p>
              <blockquote>{view.feedback.evidence}</blockquote>
              <p>{view.feedback.suggestion}</p>
              <p className="small muted">
                Điểm AI của bản này:{" "}
                {state.versions
                  .find((v) => v.id === view.versionId)
                  ?.ai?.scores.join(" / ") || "Chưa có"}
              </p>
            </>
          ) : (
            <p>
              {view.reason ||
                "Giảng viên sẽ công bố nhận xét tại đây sau khi chấm xong."}
            </p>
          )}
          <details>
            <summary>Xem bản viết đã gửi</summary>
            <p className="essay-text">
              {state.versions.find((v) => v.id === view.versionId)?.text}
            </p>
          </details>
        </Modal>
      )}
    </>
  );
}
