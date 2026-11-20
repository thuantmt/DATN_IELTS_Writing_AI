import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Check,
  LockKeyhole,
  Target,
  TrendingUp,
} from "lucide-react";
import {
  Heading,
  Badge,
  Modal,
  Empty,
  DateLabel,
  SectionTitle,
} from "../../shared/components/ui";
import { useStore } from "../../shared/api/demoStore";
import { activeCourse } from "../../shared/domain/rules";
import type { Version } from "../../shared/domain/types";
export function History() {
  const { state } = useStore();
  const [view, setView] = useState<Version | null>(null);
  const [compare, setCompare] = useState(false);
  const previous =
    view &&
    state.versions.find(
      (v) => v.essayId === view.essayId && v.number === view.number - 1,
    );
  return (
    <>
      <Heading
        eyebrow="NHẬT KÝ VIẾT"
        title="Mỗi phiên bản là một bước tiến."
        description="Bản nháp có thể sửa. Bản đã nộp được giữ nguyên để bạn nhìn lại."
      />
      <SectionTitle title="Bản nháp đang viết" />
      <div className="history-drafts">
        {Object.values(state.drafts)
          .filter((d) => !d.locked)
          .map((d) => (
            <Link
              className="card draft-card"
              key={d.questionId}
              to={`/write/${d.questionId}`}
            >
              <Badge tone="neutral">Bản nháp</Badge>
              <h3>
                {state.questions.find((q) => q.id === d.questionId)?.title}
              </h3>
              <span className="text-link">
                Tiếp tục viết <ArrowRight size={15} />
              </span>
            </Link>
          ))}
      </div>
      <SectionTitle title="Các phiên bản đã nộp" />
      {!state.versions.length ? (
        <Empty
          title="Chưa có bài đã nộp"
          description="Những phiên bản bạn hoàn thành sẽ xuất hiện tại đây."
        />
      ) : (
        <div className="card table-scroll">
          <table>
            <thead>
              <tr>
                <th>Bài viết</th>
                <th>Chế độ</th>
                <th>Ngày nộp</th>
                <th>Kết quả AI</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {[...state.versions].reverse().map((v) => (
                <tr key={v.id}>
                  <td>
                    <strong>
                      {
                        state.questions.find((q) => q.id === v.questionId)
                          ?.title
                      }
                    </strong>
                    <small>
                      V{v.number} · {v.text.trim().split(/\s+/).length} từ
                    </small>
                  </td>
                  <td>
                    <Badge tone={v.mode === "test" ? "gold" : "neutral"}>
                      {v.mode === "test" ? "Kiểm tra" : "Có trợ giúp"}
                    </Badge>
                  </td>
                  <td>
                    <DateLabel date={v.createdAt} />
                  </td>
                  <td>{v.ai ? "Đã có mẫu" : "Chưa đánh giá"}</td>
                  <td>
                    <button
                      className="text-link"
                      onClick={() => {
                        setView(v);
                        setCompare(false);
                      }}
                    >
                      Xem bài
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {view && (
        <Modal title={`Bản viết V${view.number}`} onClose={() => setView(null)}>
          {previous && (
            <button
              className="button secondary"
              onClick={() => setCompare(!compare)}
            >
              {compare ? "Ẩn bản trước" : `So sánh với V${previous.number}`}
            </button>
          )}
          <div className={compare ? "compare-grid" : ""}>
            {compare && previous && (
              <div>
                <h3>V{previous.number}</h3>
                <p className="essay-text">{previous.text}</p>
                <p>AI: {previous.ai?.scores.join(" / ") || "Chưa đánh giá"}</p>
              </div>
            )}
            <div>
              <h3>V{view.number}</h3>
              <p className="essay-text">{view.text}</p>
              <p>AI: {view.ai?.scores.join(" / ") || "Chưa đánh giá"}</p>
            </div>
          </div>
          <p className="small muted">
            Điểm trong bản demo là dữ liệu minh họa; mỗi phiên bản có kết quả
            riêng.
          </p>
          <Link
            className="button"
            to={`/write/${view.questionId}`}
            onClick={() => setView(null)}
          >
            Mở không gian viết
          </Link>
        </Modal>
      )}
    </>
  );
}
export function Assessment() {
  const { state } = useStore();
  const done = state.versions.filter((v) => v.mode === "test");
  return (
    <>
      <Heading
        eyebrow="ĐÁNH GIÁ ĐỘC LẬP"
        title="Biết mình đang ở đâu, để biết bước tiếp theo."
        description="Làm bài không có trợ giúp AI. Nhận phản hồi sau khi hoàn thành."
      />
      <div className="assessment-hero">
        <span className="big-round">
          <Target size={36} />
        </span>
        <h2>Hồ sơ đầu vào của bạn</h2>
        <p>
          Bắt đầu với hai phần Academic Writing. Bản giao diện hiện cho làm từng
          Task riêng; phiên thi 60 phút chung sẽ được bổ sung ở backend.
        </p>
        <Badge tone="gold">Chưa có band Writing tổng hợp</Badge>
      </div>
      <div className="two-columns">
        {["Task 1", "Task 2"].map((t, i) => {
          const q = state.questions.find(
            (q) => q.task === t && !q.premium && q.status === "published",
          )!;
          return (
            <div className="card assessment-card" key={t}>
              <span className="eyebrow">PHẦN 0{i + 1}</span>
              <h2>{t}</h2>
              <p>
                {i
                  ? "Trình bày và phát triển quan điểm của bạn."
                  : "Mô tả, so sánh dữ liệu trong biểu đồ."}
              </p>
              <div className="inline">
                <Badge tone="neutral">{i ? 40 : 20} phút</Badge>
                <Badge tone="neutral">{i ? 250 : 150} từ tối thiểu</Badge>
              </div>
              <Link className="button" to={`/write/${q.id}?mode=test`}>
                Bắt đầu {t} <ArrowRight size={15} />
              </Link>
            </div>
          );
        })}
      </div>
      <div className="notice">
        <LockKeyhole size={18} />
        Trong khi kiểm tra, giao diện khóa hội thoại và góp ý AI. Bản demo chưa
        có bảo vệ phiên ở máy chủ.
      </div>
      <p className="muted">
        Đã lưu {done.length} bản kiểm tra. Kết quả AI mẫu không được dùng để kết
        luận trình độ thực tế.
      </p>
    </>
  );
}
export function Progress() {
  const { state, update, toast } = useStore();
  const [target, setTarget] = useState(state.target);
  const tests = state.versions.filter((v) => v.mode === "test");
  return (
    <>
      <Heading
        eyebrow="TIẾN ĐỘ CÁ NHÂN"
        title="Nhìn lại để đi xa hơn."
        description="Tách kết quả tự làm khỏi bài có AI hỗ trợ để theo dõi đúng quá trình học."
      />
      <div className="two-columns">
        <div className="card target-card">
          <Target size={26} />
          <h2>Đích đến của bạn</h2>
          <label className="field">
            Band mục tiêu
            <select
              value={target}
              onChange={(e) => setTarget(Number(e.target.value))}
            >
              {[4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9].map((n) => (
                <option key={n} value={n}>
                  {n.toFixed(1)}
                </option>
              ))}
            </select>
          </label>
          <button
            className="button"
            onClick={() => {
              update((s) => ({ ...s, target }));
              toast("Đã lưu band mục tiêu.");
            }}
          >
            Lưu mục tiêu
          </button>
          <p className="small muted">
            Mục tiêu tự đặt không phải điểm đánh giá đầu vào.
          </p>
        </div>
        <div className="card">
          <SectionTitle title="Dữ liệu luyện tập" />
          <div className="metric-row">
            <span>Đề đã làm</span>
            <strong>
              {new Set(state.versions.map((v) => v.questionId)).size}
            </strong>
          </div>
          <div className="metric-row">
            <span>Bản có trợ giúp</span>
            <strong>
              {state.versions.filter((v) => v.mode === "practice").length}
            </strong>
          </div>
          <div className="metric-row">
            <span>Bản kiểm tra độc lập</span>
            <strong>{tests.length}</strong>
          </div>
          <div className="metric-row">
            <span>Bài giảng viên đã trả</span>
            <strong>
              {state.reviews.filter((r) => r.status === "returned").length}
            </strong>
          </div>
        </div>
      </div>
      <SectionTitle title="Tiến bộ theo từng tiêu chí" />
      <div className="card">
        <Empty
          title="Cần kết quả thật để vẽ đường tiến bộ"
          description="Sau khi nối AI và có bài kiểm tra trên những đề khác nhau, biểu đồ sẽ so sánh TA/TR, CC, LR và GRA theo cùng Task, cùng nguồn chấm."
          action={
            <Link className="button secondary" to="/assessment">
              <TrendingUp size={16} />
              Làm bài đánh giá
            </Link>
          }
        />
      </div>
      <SectionTitle title="Lỗi thường gặp" />
      <div className="notice">
        Chưa đủ dữ liệu lỗi có kiểm chứng từ ít nhất hai đề khác nhau. Nhiều bản
        sửa của cùng một bài không được tính thành nhiều bài độc lập.
      </div>
    </>
  );
}
export function Group() {
  const { state, update, toast } = useStore();
  const [assignment, setAssignment] = useState("");
  const [version, setVersion] = useState("");
  if (!state.enrollment)
    return (
      <Empty
        title="Nhóm học dành cho học viên trong khóa"
        description="Mua lượt chấm lẻ không mở nhóm học. Khóa Writing Foundation bao gồm lộ trình, đề riêng và nhóm có giảng viên hướng dẫn."
        action={
          <Link className="button" to="/courses">
            Khám phá khóa luyện
          </Link>
        }
      />
    );
  const active = activeCourse(state);
  const a = state.assignments.find((a) => a.id === assignment);
  const versions = state.versions.filter((v) => v.questionId === a?.questionId);
  return (
    <>
      <Heading
        eyebrow="KHÓA CỦA TÔI"
        title="Writing Foundation"
        description="Nhóm WF-01 · Giảng viên Nguyễn Hà · IELTS Academic Task 2"
        action={
          <Badge tone={active ? "green" : "gold"}>
            {active ? "Đang học" : "Đã hết hạn"}
          </Badge>
        }
      />
      <div className="course-strip">
        <span>
          Hạn khóa: <DateLabel date={state.enrollment.expiresAt} />
        </span>
        <span>
          {state.assignments.filter((a) => a.versionId).length} / 4 bài đã nộp
        </span>
        <span>
          {active ? state.enrollment.credits : 0} lượt chấm còn hiệu lực
        </span>
      </div>
      <div className="notice">
        <Check size={18} />
        Nộp bài tuần chỉ ghi nhận hoàn thành. Bạn tự chọn gửi giảng viên chấm ở
        trang Bài gửi giảng viên.
      </div>
      <div className="assignment-list">
        {state.assignments.map((a, i) => (
          <div className="card assignment" key={a.id}>
            <span className="assignment-index">0{i + 1}</span>
            <div className="grow">
              <h3>{a.title}</h3>
              <p>{state.questions.find((q) => q.id === a.questionId)?.title}</p>
              <span className="small muted">
                Hạn nộp: <DateLabel date={a.dueAt} />
              </span>
            </div>
            {a.versionId && <Badge>Đã nộp</Badge>}
            <div className="assignment-actions">
              <Link
                className="text-link"
                to={active ? `/write/${a.questionId}` : "/history"}
              >
                {active ? "Làm bài" : "Mở bài đã lưu"}
              </Link>
              <button
                className="button secondary"
                disabled={!active || Date.parse(a.dueAt) < Date.now()}
                onClick={() => {
                  setAssignment(a.id);
                  setVersion(
                    state.versions.find((v) => v.questionId === a.questionId)
                      ?.id || "",
                  );
                }}
              >
                Nộp bản viết
              </button>
            </div>
          </div>
        ))}
      </div>
      {assignment && (
        <Modal title="Nộp bài tuần" onClose={() => setAssignment("")}>
          {!versions.length ? (
            <p>Hãy làm bài và chốt một phiên bản trước khi nộp bài tuần.</p>
          ) : (
            <>
              <label className="field">
                Chọn bản đã nộp
                <select
                  value={version}
                  onChange={(e) => setVersion(e.target.value)}
                >
                  {versions.map((v) => (
                    <option key={v.id} value={v.id}>
                      V{v.number} ·{" "}
                      {new Date(v.createdAt).toLocaleDateString("vi-VN")}
                    </option>
                  ))}
                </select>
              </label>
              <p>Không trừ lượt giảng viên, không tự tạo yêu cầu chấm.</p>
              <button
                className="button"
                disabled={!version}
                onClick={() => {
                  update((s) =>
                    activeCourse(s) && Date.parse(a!.dueAt) > Date.now()
                      ? {
                          ...s,
                          assignments: s.assignments.map((x) =>
                            x.id === assignment
                              ? { ...x, versionId: version }
                              : x,
                          ),
                        }
                      : s,
                  );
                  setAssignment("");
                  toast("Đã ghi nhận bài tuần. Số lượt chấm được giữ nguyên.");
                }}
              >
                Xác nhận nộp bài tuần
              </button>
            </>
          )}
        </Modal>
      )}
    </>
  );
}
