import { useSearchParams } from "react-router-dom";
import { loadRows } from "../courses/service";
import { useState } from "react";
import { Check } from "lucide-react";
import { api } from "../../shared/api/client";
import {
  Badge,
  Empty,
  Heading,
  Modal,
  SectionTitle,
} from "../../shared/components/ui";
import { GroupView } from "../courses/Group";
import { Feedback } from "../reviews/Reviews";
import type {
  GroupInfo,
  Marker,
  Order,
  Product,
  Review,
} from "../courses/service";
import {
  creditName,
  dateTime,
  orderStatus,
  post,
  Result,
  reviewStatus,
  State,
  useAction,
  useResource,
} from "../courses/service";
import { AiSettings, TaxonomySettings } from "./AiSettings";

type Metrics = {
  users: number;
  questions: number;
  orders: number;
  pendingOrders: number;
  requests: number;
  pendingReviews: number;
  openTickets: number;
  aiJobs: number;
  aiFailures: number;
  aiRetries: number;
  aiMeanMs: number | null;
  aiUsage: {
    invocations: number;
    tokens: { inputTokens: number | null; outputTokens: number | null; totalTokens: number | null };
    reporting: { inputTokens: number; outputTokens: number; totalTokens: number };
    costs: {currency: string; amount: string; invocations: number}[] | null;
  };
};
export function AdminOverview() {
  const [query]=useSearchParams();
  const r = useResource(() =>
    Promise.all([api<Metrics>("/admin/metrics"), loadRows<Order>("/orders")]),
  );
  const action = useAction(),
    [order, setOrder] = useState<Order | null>(null);
  if (!r.data) return <State resource={r} />;
  const [m, allOrders] = r.data;
  const orders=query.has("order")?allOrders.filter(o=>o.id===query.get("order")):allOrders;
  return (
    <>
      <Heading
        eyebrow="TỔNG QUAN QUẢN TRỊ"
        title="Tổng quan hệ thống"
        description="Đối soát giao dịch và theo dõi hoạt động học tập."
      />
      <div className="review-summary operations-metrics">
        {[
          [m.users, "Tài khoản"],
          [m.questions, "Đề luyện"],
          [m.pendingOrders, "Đơn chờ đối soát"],
          [m.pendingReviews, "Yêu cầu đang chấm"],
          [m.openTickets, "Phiếu lỗi đang mở"],
        ].map(([value, label]) => (
          <div className="card" key={label}>
            <strong>{value}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>
      <details className="card operations-details">
        <summary>Hoạt động AI</summary>
        <p>
          {m.aiJobs} yêu cầu · {m.aiFailures} yêu cầu lỗi · {m.aiRetries} lần
          thử lại.
        </p>
        <p>
          {m.aiMeanMs === null
            ? "Chưa có thời gian xử lý đo được."
            : "Thời gian trung bình từ lúc tạo đến hoàn thành: " +
              Math.round(m.aiMeanMs / 1000) +
              " giây."}
        </p>
        <h3>Số liệu nhà cung cấp trả về</h3>
        {(["inputTokens","outputTokens","totalTokens"] as const).map((field,i)=><p key={field}>
          {["Token đầu vào","Token đầu ra","Tổng token"][i]} · {m.aiUsage.tokens[field]?.toLocaleString("vi-VN") ?? "Chưa có số liệu"}
          {" · "}{m.aiUsage.reporting[field]}/{m.aiUsage.invocations} lần gọi có số liệu
        </p>)}
        {m.aiUsage.costs ? m.aiUsage.costs.map(c=><p key={c.currency}>
          Chi phí đã báo · {c.amount} {c.currency} · {c.invocations}/{m.aiUsage.invocations} lần gọi
        </p>) : <p>Chưa có chi phí kèm đơn vị tiền từ nhà cung cấp.</p>}
      </details>
      <SectionTitle title="Đối soát đơn" />
      <Result action={action} />
      {!orders.length ? (
        <Empty
          title="Chưa có đơn"
          description="Đơn người học tạo sẽ xuất hiện ở đây."
        />
      ) : (
        <div className="card table-scroll">
          <table>
            <thead>
              <tr>
                <th>Người đặt</th>
                <th>Sản phẩm</th>
                <th>Mã đơn</th>
                <th>Đối soát</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>{o.learner.displayName}</td>
                  <td>
                    {o.title}
                    <small>
                      {o.credits} lượt
                      {o.durationDays ? " · " + o.durationDays + " ngày" : ""}
                    </small>
                  </td>
                  <td>
                    {o.id}
                    <small>{dateTime(o.createdAt)}</small>
                  </td>
                  <td>
                    <Badge>{orderStatus[o.status]}</Badge>
                    {o.handledBy && (
                      <small>
                        {o.handledBy.displayName} ·{" "}
                        {o.handledAt && dateTime(o.handledAt)} · {o.reason}{" "}
                        {o.reference}
                      </small>
                    )}
                  </td>
                  <td>
                    {o.status === "pending" && (
                      <button
                        className="button secondary"
                        onClick={() => setOrder(o)}
                      >
                        Đối soát
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {order && (
        <Modal
          title="Đối soát giao dịch ngoài website"
          onClose={() => setOrder(null)}
        >
          <p>
            {order.learner.displayName} · {order.title} · {order.id}
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              action.run(
                () =>
                  post("/admin/orders/" + order.id + "/decision", {
                    status: f.get("status"),
                    reference: f.get("reference"),
                    reason: f.get("reason"),
                  }),
                () => {
                  setOrder(null);
                  r.reload();
                },
                "Đã lưu kết quả đối soát.",
              );
            }}
          >
            <label className="field">
              Kết quả
              <select name="status">
                <option value="confirmed">
                  Đã xác minh giao dịch, cấp quyền
                </option>
                <option value="rejected">Từ chối đơn</option>
              </select>
            </label>
            <label className="field">
              Mã tham chiếu giao dịch (nếu có)
              <input name="reference" />
            </label>
            <label className="field">
              Lý do xác nhận hoặc từ chối
              <textarea name="reason" required />
            </label>
            <Result action={action} />
            <button disabled={action.busy} className="button">
              Lưu quyết định
            </button>
          </form>
        </Modal>
      )}
    </>
  );
}

export function TeacherGroup() {
  const r = useResource(() => api<GroupInfo[]>("/teacher/groups"));
  return !r.data ? (
    <State resource={r} />
  ) : r.data.length ? (
    <>
      {r.data.map((g) => (
        <GroupView key={g.id} groupId={g.id} teacher />
      ))}
    </>
  ) : (
    <Empty
      title="Chưa có nhóm được phân công"
      description="Quản trị viên phân công giảng viên phụ trách nhóm ở trang cấu hình khóa."
    />
  );
}
export function TeacherQueue() {
  const list = useResource(() => loadRows<Review>("/review-requests"));
  const claim = useAction();
  const [query,setQuery]=useSearchParams();
  const id=query.get("review");
  const setId=(id:string)=>setQuery(id?{review:id}:{});
  if (!list.data) return <State resource={list} />;
  return (
    <>
      <Heading
        eyebrow="GIẢNG DẠY"
        title="Hàng chờ chấm bài"
        description="Nhận bài lượt lẻ theo Task bạn có quyền chấm."
      />
      <Result action={claim} />
      {!list.data.length ? (
        <Empty
          title="Chưa có bài trong hàng chờ"
          description="Bài chờ nhận và bài được phân công sẽ xuất hiện tại đây."
        />
      ) : (
        <div className="card table-scroll">
          <table>
            <thead>
              <tr>
                <th>Bài viết</th>
                <th>Người học</th>
                <th>Trạng thái</th>
                <th>Hạn dự kiến</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {list.data.map((r) => (
                <tr key={r.id}>
                  <td>
                    {r.essayVersion.essay.questionVersion.title}
                    <small>
                      {r.task} · V{r.essayVersion.versionNo}
                    </small>
                  </td>
                  <td>{r.learner.displayName}</td>
                  <td>
                    <Badge>{r.assignedTeacherId ? reviewStatus[r.status] : "Chờ nhận"}</Badge>
                  </td>
                  <td>{dateTime(r.dueAt)}</td>
                  <td>
                    {r.assignedTeacherId ? (
                      <button className="text-link" onClick={() => setId(r.id)}>Mở bài</button>
                    ) : (
                      <button className="text-link" disabled={claim.busy} onClick={() => claim.run(async () => {
                        try { await post("/review-requests/" + r.id + "/claim"); }
                        catch (error) { list.reload(); throw error; }
                      }, () => setId(r.id))}>Nhận chấm</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {id && (
        <MarkReview
          id={id}
          close={() => {
            setId("");
            list.reload();
          }}
        />
      )}
    </>
  );
}
function MarkReview({ id, close }: { id: string; close: () => void }) {
  const r = useResource(() => api<Review>("/review-requests/" + id), [id]),
    a = useAction();
  const item = r.data;
  return (
    <Modal title="Chấm phiên bản đã gửi" onClose={close}>
      {item ? (
        <>
          <div>
            <h3>{item.essayVersion.essay.questionVersion.title}</h3>
            <p>
              {item.task} · V{item.essayVersion.versionNo} ·{" "}
              {item.learner.displayName}
            </p>
          </div>
          {item.status === "returned" ? (
            <Feedback review={item} />
          ) : (
            <>
              <p>{item.essayVersion.essay.questionVersion.prompt}</p>
              <p className="essay-text">{item.essayVersion.text}</p>
            </>
          )}
          {item.status === "waiting" && (
            <button
              className="button"
              disabled={a.busy}
              onClick={() =>
                a.run(() => post("/review-requests/" + id + "/claim"), r.reload)
              }
            >
              Bắt đầu chấm
            </button>
          )}
          {item.status === "marking" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget),
                  publish =
                    (e.nativeEvent as SubmitEvent).submitter?.getAttribute(
                      "value",
                    ) === "publish";
                const body = {
                  scores: [0, 1, 2, 3].map((i) => Number(f.get("score" + i))),
                  note: f.get("note"),
                  evidence: f.get("evidence"),
                  suggestion: f.get("suggestion"),
                };
                a.run(
                  async () => {
                    await api("/review-requests/" + id + "/evaluation-draft", {
                      method: "PUT",
                      body,
                    });
                    if (publish)
                      await post("/review-requests/" + id + "/publish");
                  },
                  publish ? close : r.reload,
                  publish ? "Đã công bố." : "Đã lưu nhận xét.",
                );
              }}
            >
              <div className="score-grid">
                {[item.task === "Task 1" ? "TA" : "TR", "CC", "LR", "GRA"].map(
                  (label, i) => (
                    <label className="field" key={label}>
                      {label}
                      <input
                        name={"score" + i}
                        type="number"
                        step="0.5"
                        min="0"
                        max="9"
                        defaultValue={item.evaluation?.scores[i] ?? ""}
                        required
                      />
                    </label>
                  ),
                )}
              </div>
              <label className="field">
                Nhận xét
                <textarea
                  required
                  name="note"
                  defaultValue={item.evaluation?.note || ""}
                />
              </label>
              <label className="field">
                Dẫn chứng nguyên văn (không bắt buộc)
                <textarea
                  name="evidence"
                  defaultValue={item.evaluation?.evidence || ""}
                />
              </label>
              <label className="field">
                Gợi ý sửa
                <textarea
                  required
                  name="suggestion"
                  defaultValue={item.evaluation?.suggestion || ""}
                />
              </label>
              <div className="modal-actions">
                <button
                  className="button secondary"
                  value="draft"
                  disabled={a.busy}
                >
                  Lưu nháp chấm
                </button>
                <button className="button" value="publish" disabled={a.busy}>
                  Công bố nhận xét
                </button>
              </div>
            </form>
          )}
          <Result action={a} />
        </>
      ) : (
        <State resource={r} />
      )}
    </Modal>
  );
}

export function AdminReviews() {
  const r = useResource(() =>
    Promise.all([
      loadRows<Review>("/review-requests"),
      api<Marker[]>("/admin/markers"),
    ]),
  );
  const a = useAction(),
    [chosen, setChosen] = useState<{ item: Review; cancel: boolean } | null>(
      null,
    );
  if (!r.data) return <State resource={r} />;
  const [reviews, markers] = r.data;
  return (
    <>
      <Heading
        eyebrow="ĐIỀU PHỐI"
        title="Điều phối chấm bài"
        description="Phân công theo Task và hoàn lượt khi không thể bố trí người chấm."
      />
      <Result action={a} />
      {!reviews.length ? (
        <Empty
          title="Chưa có yêu cầu"
          description="Các yêu cầu chấm của người học sẽ xuất hiện tại đây."
        />
      ) : (
        <div className="card table-scroll">
          <table>
            <thead>
              <tr>
                <th>Bài gửi</th>
                <th>Trạng thái</th>
                <th>Giảng viên</th>
                <th>Điều phối</th>
              </tr>
            </thead>
            <tbody>
              {reviews.map((item) => (
                <tr key={item.id}>
                  <td>
                    {item.essayVersion.essay.questionVersion.title}
                    <small>
                      {item.task} · V{item.essayVersion.versionNo} ·{" "}
                      {creditName(item.creditGrant.kind)}
                    </small>
                  </td>
                  <td>
                    <Badge>{reviewStatus[item.status]}</Badge>
                    <small>{item.reason}</small>
                  </td>
                  <td>{item.assignedTeacher?.displayName ?? "Chưa phân công"}</td>
                  <td>
                    {["waiting", "marking"].includes(item.status) && (
                      <>
                        <button
                          className="text-link"
                          onClick={() => setChosen({ item, cancel: false })}
                        >
                          {item.assignedTeacherId ? "Đổi người chấm" : "Phân công"}
                        </button>{" "}
                        <button
                          className="text-link danger"
                          onClick={() => setChosen({ item, cancel: true })}
                        >
                          Hủy &amp; hoàn lượt
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {chosen && (
        <Modal
          title={
            chosen.cancel ? "Hủy yêu cầu và hoàn một lượt" : chosen.item.assignedTeacherId ? "Chuyển người chấm" : "Phân công người chấm"
          }
          onClose={() => setChosen(null)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              a.run(
                () =>
                  post(
                    "/review-requests/" +
                      chosen.item.id +
                      "/" +
                      (chosen.cancel ? "cancel" : "reassign"),
                    { reason: f.get("reason"), teacherId: f.get("teacher") },
                  ),
                () => {
                  setChosen(null);
                  r.reload();
                },
                "Đã cập nhật yêu cầu.",
              );
            }}
          >
            {!chosen.cancel && (
              <label className="field">
                Giảng viên cùng Task
                <select name="teacher" defaultValue="" required>
                  <option value="">Chọn người chấm</option>
                  {markers
                    .filter(
                      (m) =>
                        m.task === chosen.item.task &&
                        m.user.id !== chosen.item.assignedTeacherId,
                    )
                    .map((m) => (
                      <option key={m.user.id} value={m.user.id}>
                        {m.user.displayName}
                      </option>
                    ))}
                </select>
              </label>
            )}
            <label className="field">
              Lý do
              <textarea name="reason" required />
            </label>
            <Result action={a} />
            <button className="button" disabled={a.busy}>
              {chosen.cancel
                ? "Xác nhận hủy và hoàn lượt"
                : "Xác nhận đổi người chấm"}
            </button>
          </form>
        </Modal>
      )}
    </>
  );
}

export function Settings() {
  const r = useResource(() =>
    Promise.all([api<Product[]>("/products"), api<Marker[]>("/admin/markers")]),
  );
  const a = useAction();
  if (!r.data) return <State resource={r} />;
  const [products, markers] = r.data,
    p = products.find((p) => p.kind === "course");
  return (
    <>
      <Heading
        eyebrow="CẤU HÌNH SẢN PHẨM"
        title="Cấu hình sản phẩm và chấm bài"
        description="Quyền lợi mới áp dụng cho những đơn phát sinh sau khi lưu."
      />
      {p && (
        <form
          className="card"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            a.run(
              () =>
                api("/admin/products/" + p.id, {
                  method: "PUT",
                  body: {
                    durationDays: Number(f.get("days")),
                    credits: Number(f.get("credits")),
                    teacherId: f.get("teacher"),
                  },
                }),
              r.reload,
              "Đã lưu cấu hình.",
            );
          }}
        >
          <SectionTitle title={p.title + " · Task 2"} />
          <label className="field">
            Thời hạn khóa (ngày)
            <input
              required
              name="days"
              type="number"
              min="28"
              max="90"
              defaultValue={p.durationDays || 28}
            />
          </label>
          <label className="field">
            Số lượt chấm trong khóa
            <input
              required
              name="credits"
              type="number"
              min="1"
              max="10"
              defaultValue={p.credits}
            />
          </label>
          <label className="field">
            Giảng viên phụ trách nhóm {p.group?.name}
            <select name="teacher" defaultValue={p.group?.teacher?.id || ""}>
              <option value="">Chưa phân công</option>
              {markers
                .filter((m) => m.task === "Task 2")
                .map((m) => (
                  <option key={m.user.id} value={m.user.id}>
                    {m.user.displayName}
                  </option>
                ))}
            </select>
          </label>
          <button className="button" disabled={a.busy}>
            Lưu cấu hình
          </button>
        </form>
      )}
      <Result action={a} />
      <AiSettings />
      <TaxonomySettings />
    </>
  );
}
type Ticket = {
  id: string; text: string; status: string; createdAt: string;
  questionId: string|null; jobId: string|null; attachment: {name:string}|null;
  resolvedAt:string|null; resolvedBy:{displayName:string}|null;
};
type ReportContext = {
  questions:{id:string;task:string;title:string}[];
  jobs:{id:string;kind:string;status:string;createdAt:string}[];
};
async function attachmentData(file:File|null){
  if(!file)return;
  if(!["image/png","image/jpeg"].includes(file.type)||file.size===0||file.size>256*1024)
    throw new Error("Chọn ảnh PNG hoặc JPEG, tối đa 256 KiB.");
  const url=await new Promise<string>((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(String(reader.result));
    reader.onerror=()=>reject(new Error("Không đọc được ảnh đính kèm."));
    reader.readAsDataURL(file);
  });
  return {name:file.name,mime:file.type,data:url.substring(url.indexOf(",")+1)};
}
export function Support({ admin = false }: { admin?: boolean }) {
  const [query]=useSearchParams();
  const r = useResource(() => api<Ticket[]>("/support-tickets")),
    a = useAction(),
    [text, setText] = useState(""),
    [questionId,setQuestionId]=useState(""),
    [jobId,setJobId]=useState(""),
    [file,setFile]=useState<File|null>(null),
    [requestKey,setRequestKey]=useState(()=>crypto.randomUUID()),
    [uploadKey,setUploadKey]=useState(0);
  const choices=useResource(()=>admin?Promise.resolve<ReportContext>({questions:[],jobs:[]}):api<ReportContext>("/support-context"),[String(admin)]);
  if (!r.data) return <State resource={r} />;
  return (
    <>
      <Heading
        eyebrow="HỖ TRỢ"
        title={
          admin
            ? "Phiếu báo lỗi hệ thống"
            : "Trợ giúp và báo lỗi"
        }
        description="Báo lỗi kỹ thuật hoặc nội dung đề. Phiếu hỗ trợ không tiêu hao lượt chấm."
      />
      {!admin && (
        <form
          className="card support-form"
          onSubmit={(e) => {
            e.preventDefault();
            a.run(
              async () => post("/support-tickets", { text,questionId:questionId||undefined,jobId:jobId||undefined,attachment:await attachmentData(file) },requestKey),
              () => {
                setText("");
                setRequestKey(crypto.randomUUID());
                setFile(null);setQuestionId("");setJobId("");setUploadKey(n=>n+1);
                r.reload();
              },
              "Đã ghi nhận phiếu báo lỗi.",
            );
          }}
        >
          <label className="field">
            Mô tả vấn đề
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              required
              maxLength={5000}
            />
          </label>
          {choices.data?<><label className="field">Đề liên quan (tùy chọn)
            <select value={questionId} onChange={e=>setQuestionId(e.target.value)}>
              <option value="">Chọn đề nếu có</option>
              {choices.data.questions.map(q=><option key={q.id} value={q.id}>{q.task} · {q.title}</option>)}
            </select>
          </label><label className="field">Yêu cầu AI gần đây (tùy chọn)
            <select value={jobId} onChange={e=>setJobId(e.target.value)}>
              <option value="">Chọn yêu cầu nếu có</option>
              {choices.data.jobs.map(j=><option key={j.id} value={j.id}>{dateTime(j.createdAt)} · {j.kind==="evaluation"?"Đánh giá bài":"Hội thoại"} · {j.status}</option>)}
            </select>
          </label></>:<State resource={choices}/>}
          <label className="field">Ảnh minh họa (PNG hoặc JPEG, tối đa 256 KiB)
            <input key={uploadKey} type="file" accept="image/png,image/jpeg" onChange={e=>setFile(e.target.files?.[0]||null)}/>
          </label>
          <button className="button" disabled={a.busy || !text.trim()}>
            Gửi báo lỗi
          </button>
        </form>
      )}
      <Result action={a} />
      <SectionTitle title="Danh sách phiếu" />
      {r.data.length ? (
        r.data.filter(t=>!query.has("ticket") || t.id===query.get("ticket")).map((t) => (
          <div key={t.id} className="card ticket">
            <div>
              <Badge>{t.status === "open" ? "Chờ xử lý" : "Đã xử lý"}</Badge>
              <small> {dateTime(t.createdAt)}</small>
              <p>{t.text}</p>
              {t.questionId&&<small>Đề liên quan · {t.questionId}</small>}
              {t.jobId&&<small>Yêu cầu AI · {t.jobId}</small>}
              {t.attachment&&<a className="text-link" href={"/api/v1/support-tickets/"+encodeURIComponent(t.id)+"/attachment"} download={t.attachment.name}>Tải ảnh · {t.attachment.name}</a>}
              {t.resolvedAt&&<small>Đã xử lý {dateTime(t.resolvedAt)}{t.resolvedBy&&" · "+t.resolvedBy.displayName}</small>}
            </div>
            {admin && t.status === "open" && (
              <button
                className="button secondary"
                disabled={a.busy}
                onClick={() =>
                  a.run(
                    () => post("/admin/support-tickets/" + t.id + "/resolve"),
                    r.reload,
                  )
                }
              >
                <Check size={16} />
                Đánh dấu đã xử lý
              </button>
            )}
          </div>
        ))
      ) : (
        <Empty
          title="Chưa có phiếu báo lỗi"
          description="Các phiếu được ghi nhận sẽ hiển thị tại đây."
        />
      )}
    </>
  );
}
