import { useSearchParams } from "react-router-dom";
import { loadRows } from "../courses/service";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Clock3, Plus } from "lucide-react";
import { api } from "../../shared/api/client";
import { Badge, Empty, Heading, Modal } from "../../shared/components/ui";
import { GradingWordCount } from "../../shared/components/GradingWordCount";
import type { Credit, Review, Version } from "../courses/service";
import {
  creditName,
  dateTime,
  effective,
  post,
  Result,
  reviewStatus,
  State,
  useAction,
  useResource,
} from "../courses/service";

function teacherLabel(review: Review) {
  return review.assignedTeacher?.displayName ??
    (review.status === "waiting" ? "Chờ giảng viên nhận" : "Chưa có giảng viên");
}

export function Feedback({ review }: { review: Review }) {
  const f = review.evaluation;
  return (
    <>
      <Badge>{reviewStatus[review.status]}</Badge>
      <p>
        {teacherLabel(review)} · Hạn dự kiến{" "}
        {dateTime(review.dueAt)}
      </p>
      {review.reason && <p>{review.reason}</p>}
      {f && (
        <>
          <h3>Điểm giảng viên</h3>
          <div className="score-grid">
            {f.scores.map((score, i) => (
              <div key={i}>
                <strong>{score}</strong>
                <span>
                  {
                    [review.task === "Task 1" ? "TA" : "TR", "CC", "LR", "GRA"][
                      i
                    ]
                  }
                </span>
              </div>
            ))}
          </div>
          <p>{f.note}</p>
          {f.evidence?.trim() && <blockquote>{f.evidence}</blockquote>}
          <p>{f.suggestion}</p>
        </>
      )}
      <details>
        <summary>
          Xem bản viết đã gửi · V{review.essayVersion.versionNo}
        </summary>
        <p>{review.essayVersion.essay.questionVersion.prompt}</p>
        <p className="essay-text">{review.essayVersion.text}</p>
      </details>
    </>
  );
}
function ReviewDetail({ id, close }: { id: string; close: () => void }) {
  const detail = useResource(() => api<Review>("/review-requests/" + id), [id]);
  return (
    <Modal title="Chi tiết yêu cầu chấm" onClose={close}>
      {detail.data ? (
        <Feedback review={detail.data} />
      ) : (
        <State resource={detail} />
      )}
    </Modal>
  );
}
export default function Reviews() {
  const list = useResource(() =>
    Promise.all([
      loadRows<Review>("/review-requests"),
      loadRows<Credit>("/me/credits"),
      loadRows<Version>("/me/review-versions"),
    ]),
  );
  const [query,setQuery]=useSearchParams();
  const view=query.get("review");
  const setView=(id:string)=>setQuery(id?{review:id}:{});
  const [filter, setFilter] = useState("all"),
    [key, setKey] = useState(""),
    [versionId, setVersion] = useState(""),
    [grant, setGrant] = useState("");
  const action = useAction();
  if (!list.data) return <State resource={list} />;
  const [reviews, credits, versions] = list.data,
    available = versions.filter(
      (v) =>
        !reviews.some(
          (r) => r.essayVersionId === v.id && r.status !== "cancelled",
        ),
    );
  const version = available.find((v) => v.id === versionId),
    eligible = credits.filter(
      (c) =>
        effective(c) &&
        c.remaining > 0 &&
        (!c.task || c.task === version?.task),
    );
  const credit = eligible.find((c) => c.id === grant) || eligible[0],
    filtered = reviews.filter((r) => filter === "all" || r.status === filter);
  const canRequest = version && version.length.wordCount >= version.length.minimumGradingWords;
  return (
    <>
      <Heading
        eyebrow="PHẢN HỒI TỪ GIẢNG VIÊN"
        title="Bài gửi giảng viên"
        description="Theo dõi đúng phiên bản, đúng người chấm và thời gian trả dự kiến."
        action={
          <button
            className="button"
            onClick={() => {
              setVersion(available[0]?.id || "");
              setGrant("");
              setKey(crypto.randomUUID());
            }}
          >
            <Plus size={17} /> Gửi bài chấm
          </button>
        }
      />
      <Result action={action} />
      <div className="review-summary">
        {["single", "course"].map((kind) => (
          <div className="card" key={kind}>
            <strong>
              {credits
                .filter((c) => effective(c) && c.kind === kind)
                .reduce((n, c) => n + c.remaining, 0)}
            </strong>
            <span>{creditName(kind)} còn hiệu lực</span>
          </div>
        ))}
        <div className="card">
          <strong>
            {
              reviews.filter((r) => ["waiting", "marking"].includes(r.status))
                .length
            }
          </strong>
          <span>Bài đang chờ phản hồi</span>
        </div>
      </div>
      <div className="toolbar">
        <div className="tabs">
          {Object.entries({ all: "Tất cả", ...reviewStatus }).map(
            ([s, label]) => (
              <button
                key={s}
                className={filter === s ? "selected" : ""}
                onClick={() => setFilter(s)}
              >
                {label}
              </button>
            ),
          )}
        </div>
        <Link className="text-link" to="/courses">
          Mua thêm lượt →
        </Link>
      </div>
      {!filtered.length ? (
        <Empty
          title="Chưa có bài trong danh sách này"
          description="Nộp một phiên bản bài viết rồi chọn Gửi bài chấm."
          action={
            <Link to="/practice" className="button secondary">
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
              {filtered.map((r) => (
                <tr key={r.id}>
                  <td>
                    {r.essayVersion.essay.questionVersion.title}
                    <small>
                      {r.task} · V{r.essayVersion.versionNo} ·{" "}
                      {teacherLabel(r)}
                    </small>
                  </td>
                  <td>{creditName(r.creditGrant.kind)}</td>
                  <td>
                    <Badge>{reviewStatus[r.status]}</Badge>
                  </td>
                  <td>{dateTime(r.dueAt)}</td>
                  <td>
                    <button className="text-link" onClick={() => setView(r.id)}>
                      Chi tiết
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="notice">
        <Clock3 size={18} />
        Bài gửi trước khi khóa hết hạn vẫn được trả. Điểm giảng viên được lưu
        riêng với điểm AI.
      </div>
      {view && <ReviewDetail id={view} close={() => setView("")} />}
      {key && (
        <Modal
          title="Gửi một phiên bản cho giảng viên"
          onClose={() => setKey("")}
        >
          {!available.length ? (
            <Empty
              title="Chưa có phiên bản để gửi"
              description="Hãy nộp bài hoặc tạo một phiên bản sửa chưa gửi giảng viên."
            />
          ) : (
            <>
              <label className="field">
                Phiên bản bài viết
                <select
                  value={versionId}
                  onChange={(e) => {
                    setVersion(e.target.value);
                    setGrant("");
                    setKey(crypto.randomUUID());
                  }}
                >
                  {available.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.title} · {v.task} · V{v.versionNo}
                    </option>
                  ))}
                </select>
              </label>
              {version && <GradingWordCount length={version.length} />}
              <label className="field">
                Nguồn lượt
                <select
                  value={credit?.id || ""}
                  onChange={(e) => {
                    setGrant(e.target.value);
                    setKey(crypto.randomUUID());
                  }}
                >
                  {!eligible.length && (
                    <option value="">Chưa có lượt phù hợp</option>
                  )}
                  {eligible.map((c) => (
                    <option key={c.id} value={c.id}>
                      {creditName(c.kind)} · Còn {c.remaining}
                      {c.expiresAt ? " · Hết hạn " + dateTime(c.expiresAt) : ""}
                    </option>
                  ))}
                </select>
              </label>
              {canRequest && (
                <p className="notice">
                  {version.task} · V{version.versionNo} · Dự kiến trả trong 48
                  giờ kể từ khi gửi. Xác nhận sẽ dùng một lượt.
                </p>
              )}
              <Result action={action} />
              <button
                className="button"
                disabled={!credit || !canRequest || action.busy}
                onClick={() =>
                  action.run(
                    () =>
                      post(
                        "/review-requests",
                        { essayVersionId: versionId, creditGrantId: credit.id },
                        key,
                      ),
                    () => {
                      setKey("");
                      list.reload();
                    },
                    "Đã gửi yêu cầu chấm.",
                  )
                }
              >
                Xác nhận gửi · 1 lượt
              </button>
            </>
          )}
        </Modal>
      )}
    </>
  );
}
