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
  SectionTitle,
} from "../../shared/components/ui";
import type { Credit, Enrollment, Order, Product } from "./service";
import {
  State,
  creditName,
  dateTime,
  effective,
  formatPrice,
  orderStatus,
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
  if (!resource.data) return <State resource={resource} />;
  const [products, orders, credits, enrollments] = resource.data;
  return (
    <>
      <Heading
        eyebrow="IELTS ACADEMIC WRITING"
        title="Khóa luyện và lượt chấm bài"
        description="Giảng viên giúp bạn nhìn sâu hơn vào bài viết với nhận xét dành cho đúng phiên bản bạn chọn."
      />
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
              enrollments.some((e) => e.groupId === p.groupId && Date.parse(e.expiresAt) > Date.now());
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
                "Điểm cho bốn tiêu chí, nhận xét và gợi ý sửa",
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
              <div className="price">{formatPrice(p.priceVnd)} <span>/ {course ? "khóa" : "lượt"}</span></div>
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
                <Link className="button full" to={`/checkout/${p.id}`}>
                  {course ? "Mua khóa học" : "Mua lượt chấm"}{" "}
                  <ArrowRight size={16} />
                </Link>
              )}
              {learner && !course && credits.some(c => c.kind === "single" && c.remaining > 0 && effective(c)) && (
                <Link className="text-link" to="/reviews">Dùng lượt để gửi bài chấm</Link>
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
      {learner && <OrderTable orders={orders}/>}
    </>
  );
}

function OrderTable({orders}:{orders:Order[]}) {
  return orders.length === 0 ? (
        <p>Bạn chưa có đơn nào.</p>
      ) : (
        <div className="card table-scroll">
          <table>
            <thead>
              <tr>
                <th>Sản phẩm</th>
                <th>Mã đơn</th>
                <th>Ngày tạo</th>
                <th>Thanh toán</th>
                <th>Trạng thái</th>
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
                  <td><Link to={`/orders/${o.id}`}>{o.id}</Link></td>
                  <td>{dateTime(o.createdAt)}</td>
                  <td>{o.amountVnd != null ? formatPrice(o.amountVnd) : "—"}
                    <small>{o.paymentMethod?.label}</small>
                  </td>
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
      );
}

export function PurchaseHistory(){
  const resource=useResource(()=>loadRows<Order>("/orders"));
  if(!resource.data) return <State resource={resource}/>;
  return <><Link to="/account">Tài khoản của tôi</Link><Heading title="Lịch sử mua hàng"/><OrderTable orders={resource.data}/></>;
}
