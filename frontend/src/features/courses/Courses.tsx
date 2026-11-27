import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  Check,
  GraduationCap,
  Ticket,
  Users,
} from "lucide-react";
import { api } from "../../shared/api/client";
import { useSession } from "../../shared/api/session";
import {
  Badge,
  Empty,
  Heading,
  Modal,
  SectionTitle,
} from "../../shared/components/ui";
import type { Credit, Enrollment, Order, Product } from "./service";
import {
  Result,
  State,
  creditName,
  dateTime,
  effective,
  orderStatus,
  post,
  useAction,
  loadRows,
  useResource,
} from "./service";

export default function Courses() {
  const {user} = useSession();
  const learner = user?.role === "learner";
  const resource = useResource(() =>
    Promise.all([
      api<Product[]>("/products"),
      learner ? loadRows<Order>("/orders") : [],
      learner ? loadRows<Credit>("/me/credits") : [],
      learner ? loadRows<Enrollment>("/me/enrollments") : [],
    ]), [user?.id || "guest"],
  );
  const action = useAction(),
    [choice, setChoice] = useState<{ product: Product; key: string } | null>(
      null,
    );
  if (!resource.data) return <State resource={resource} />;
  const [products, orders, credits, enrollments] = resource.data;
  return (
    <>
      <Heading
        eyebrow="HỌC THEO CÁCH CỦA BẠN"
        title="Tự luyện mỗi ngày. Có hướng dẫn khi cần."
        description="Giảng viên giúp bạn nhìn sâu hơn vào bài viết với nhận xét dành cho đúng phiên bản bạn chọn."
      />
      <div className="notice">
        <Ticket size={18} />
        Đơn được quản trị viên đối soát thủ công. Website chưa thu tiền trực
        tuyến.
      </div>
      <Result action={action} />
      {!products.length && (
        <Empty
          title="Chưa có sản phẩm"
          description="Các khóa và lượt chấm được công bố sẽ hiển thị tại đây."
        />
      )}
      <div className="product-grid">
        {products.map((p) => {
          const course = p.kind === "course",
            active =
              course &&
              enrollments.some((e) => Date.parse(e.expiresAt) > Date.now());
          const benefits = course
            ? [
                p.durationDays +
                  " ngày · " +
                  p.group?._count.assignments +
                  " bài tuần",
                p.credits + " lượt chấm Task 2",
                "Nhóm " +
                  p.group?.name +
                  (p.group?.teacher ? " · " + p.group.teacher.displayName : ""),
                "Đề riêng và theo dõi bài tập theo tuần",
                "Giữ bài và nhận xét sau khi hết khóa",
              ]
            : [
                "Một phiên bản của một Task 1 hoặc Task 2",
                "Bốn điểm tiêu chí, dẫn chứng và gợi ý sửa",
                "Lượt lẻ không hết hạn",
                "Không mở nhóm học hoặc đề riêng",
              ];
          return (
            <div
              className={"card product " + (course ? "featured" : "")}
              key={p.id}
            >
              <div className="product-icon">
                {course ? <GraduationCap size={26} /> : <Ticket size={26} />}
              </div>
              <Badge tone={course ? "green" : "neutral"}>
                {course ? "KHÓA CÓ HƯỚNG DẪN" : "LINH HOẠT"}
              </Badge>
              <h2>{p.title}</h2>
              <p>
                {course
                  ? "Một lộ trình Task 2, từ phát triển ý đến hoàn thiện bài viết."
                  : "Gửi riêng một bài cho giảng viên khi bạn muốn biết mình nên sửa điều gì."}
              </p>
              <ul className="benefits">
                {benefits.map((b) => (
                  <li key={b}>
                    <Check size={16} />
                    {b}
                  </li>
                ))}
              </ul>
              {!user ? <Link className="button full" state={{from:"/courses"}} to="/login">Đăng nhập để đăng ký</Link> : !learner ? null : active ? (
                <Link className="button full" to="/group">
                  Vào khóa của tôi <ArrowRight size={16} />
                </Link>
              ) : (
                <button
                  className="button full"
                  onClick={() =>
                    setChoice({ product: p, key: crypto.randomUUID() })
                  }
                >
                  {course ? "Đăng ký khóa" : "Đặt lượt chấm"}{" "}
                  <ArrowRight size={16} />
                </button>
              )}
              {learner && <small>
                {creditName(p.kind)} còn hiệu lực:{" "}
                {credits
                  .filter((c) => c.kind === p.kind && effective(c))
                  .reduce((n, c) => n + c.remaining, 0)}
              </small>}
            </div>
          );
        })}
      </div>
      <div className="card explain-card">
        <h3>Một lượt chấm bao gồm những gì?</h3>
        <p>
          Giảng viên chấm một phiên bản của một Task. Tự sửa và hỏi AI không
          tiêu hao lượt giảng viên.
        </p>
        <div className="info-columns">
          <div>
            <Check />
            <strong>Gửi thành công mới trừ lượt</strong>
          </div>
          <div>
            <CalendarDays />
            <strong>Đã nhận bài thì vẫn trả bài</strong>
          </div>
          <div>
            <Users />
            <strong>Nộp bài nhóm là thao tác riêng</strong>
          </div>
        </div>
      </div>
      {learner && <SectionTitle title="Lịch sử đơn" />}
      {!learner ? null : orders.length === 0 ? (
        <p>Bạn chưa có đơn nào.</p>
      ) : (
        <div className="card table-scroll">
          <table>
            <thead>
              <tr>
                <th>Sản phẩm</th>
                <th>Mã đơn</th>
                <th>Ngày tạo</th>
                <th>Kết quả đối soát</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>
                    {o.title}
                    <small>
                      {o.credits} lượt
                      {o.durationDays ? " · " + o.durationDays + " ngày" : ""}
                    </small>
                  </td>
                  <td>{o.id}</td>
                  <td>{dateTime(o.createdAt)}</td>
                  <td>
                    <Badge>{orderStatus[o.status]}</Badge>
                    <small>
                      {o.reason} {o.reference}
                    </small>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {choice && (
        <Modal
          title={"Xác nhận đặt " + choice.product.title}
          onClose={() => setChoice(null)}
        >
          <p>
            {choice.product.credits} lượt
            {choice.product.durationDays
              ? " · " +
                choice.product.durationDays +
                " ngày kể từ khi đơn được xác nhận"
              : ""}
            . Bạn có thể theo dõi kết quả ở lịch sử đơn.
          </p>
          <Result action={action} />
          <button
            className="button"
            disabled={action.busy}
            onClick={() =>
              action.run(
                () =>
                  post("/orders", { productId: choice.product.id }, choice.key),
                () => {
                  setChoice(null);
                  resource.reload();
                },
                "Đã gửi đơn chờ đối soát.",
              )
            }
          >
            Tạo đơn chờ đối soát
          </button>
        </Modal>
      )}
    </>
  );
}
