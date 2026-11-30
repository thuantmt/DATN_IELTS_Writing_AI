import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, GraduationCap, Ticket } from "lucide-react";
import { api } from "../../shared/api/client";
import { useSession } from "../../shared/api/session";
import { Heading } from "../../shared/components/ui";
import {
  State, Result, formatPrice, loadRows, orderStatus, post, useAction, useResource,
  type Enrollment, type Order, type PaymentMethod, type Product,
} from "./service";
import "./checkout.css";

export function Checkout() {
  const { productId = "" } = useParams();
  const { user } = useSession();
  const resource = useResource(() => Promise.all([
    api<Product[]>("/products"), api<PaymentMethod[]>("/payment-methods"), loadRows<Enrollment>("/me/enrollments"),
  ]), [productId, user!.id]);
  if (!resource.data) return <State resource={resource} />;
  const [products, methods, enrollments] = resource.data;
  const product = products.find(p => p.id === productId);
  if (!product) return <><Heading title="Không tìm thấy sản phẩm" /><Link to="/courses">Trở về khóa học</Link></>;
  if (enrollments.some(e => e.groupId === product.groupId && Date.parse(e.expiresAt) > Date.now()))
    return <><Heading title="Bạn đã sở hữu khóa học này" /><Link className="button" to="/group">Vào khóa của tôi</Link></>;
  return <PaymentForm key={user!.id + productId} product={product} methods={methods} />;
}

function PaymentForm({ product, methods }: { product: Product; methods: PaymentMethod[] }) {
  const { user } = useSession();
  const navigate = useNavigate();
  const action = useAction();
  const [key] = useState(() => crypto.randomUUID());
  const [name, setName] = useState(user!.displayName);
  const [email, setEmail] = useState(user!.email);
  const [methodId, setMethodId] = useState(methods[0]?.id ?? "");
  const [review, setReview] = useState(false);
  const [validated, setValidated] = useState(false);
  const nameError = !name.trim() ? "Nhập họ tên của bạn." : "";
  const emailError = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? "Nhập địa chỉ email hợp lệ." : "";
  const method = methods.find(m => m.id === methodId);
  const course = product.kind === "course";
  function submit(event: React.FormEvent) {
    event.preventDefault();
    setValidated(true);
    if (nameError || emailError || !method) return;
    if (!review) {
      setReview(true);
      return;
    }
    void action.run(async () => {
      const order = await post<Order>("/orders", {
        productId: product.id, paymentMethodId: method.id, amountVnd: product.priceVnd,
        contactName: name.trim(), contactEmail: email.trim(),
      }, key);
      navigate("/orders/" + order.id, { replace: true });
    });
  }
  return <>
    <Link className="text-link checkout-back" to="/courses"><ArrowLeft size={16} /> Khóa luyện &amp; lượt chấm</Link>
    <Heading title={review ? "Kiểm tra đơn hàng" : "Thanh toán"} eyebrow={review ? "BƯỚC 2 / 2" : "BƯỚC 1 / 2"} />
    <form className="checkout-grid" noValidate onSubmit={submit}>
      <section className="card checkout-panel">
        <h2>Thông tin thanh toán</h2>
        {review ? <dl className="checkout-details">
          <dt>Họ tên</dt><dd>{name.trim()}</dd>
          <dt>Email liên hệ</dt><dd>{email.trim()}</dd>
          <dt>Phương thức thanh toán</dt><dd>{method?.label}</dd>
        </dl> : <>
          <label className="field">Họ tên
            <input autoComplete="name" maxLength={100} required value={name} onChange={e => setName(e.target.value)}
              aria-invalid={validated && !!nameError} aria-describedby={validated && nameError ? "name-error" : undefined} />
          </label>
          {validated && nameError && <small role="alert" id="name-error">{nameError}</small>}
          <label className="field">Email liên hệ
            <input type="email" autoComplete="email" maxLength={254} required value={email} onChange={e => setEmail(e.target.value)}
              aria-invalid={validated && !!emailError} aria-describedby={validated && emailError ? "email-error" : undefined} />
          </label>
          {validated && emailError && <small role="alert" id="email-error">{emailError}</small>}
          <fieldset className="checkout-methods"><legend>Phương thức thanh toán</legend>
            {methods.map(m => <label key={m.id}>
              <input type="radio" name="paymentMethod" value={m.id} checked={methodId === m.id} onChange={() => setMethodId(m.id)} />
              {m.label}
            </label>)}
            {!methods.length && <p>Chưa có phương thức thanh toán khả dụng.</p>}
          </fieldset>
        </>}
        {review && <button type="button" className="button secondary" disabled={action.busy} onClick={() => setReview(false)}>Chỉnh sửa</button>}
      </section>
      <section className="card checkout-panel checkout-summary">
        <h2>Tóm tắt đơn hàng</h2>
        <div className="checkout-item">{course ? <GraduationCap /> : <Ticket />}<strong>{product.title}</strong></div>
        <p>{course ? `${product.durationDays} ngày · ${product.group?._count.assignments} bài tuần · ${product.credits} lượt chấm Task 2` : `${product.credits} lượt chấm Task 1 hoặc Task 2`}</p>
        <p>Số lượng: 1</p>
        <div className="checkout-total">Tổng tiền <strong>{formatPrice(product.priceVnd)}</strong></div>
        <Result action={action} />
        {review && <p>Đây là phiên bản demo. Bạn sẽ không bị trừ tiền.</p>}
        <button className="button full" disabled={action.busy || !method}>{action.busy ? "Đang xác nhận…" : review ? "Xác nhận thanh toán" : "Tiếp tục"}</button>
      </section>
    </form>
  </>;
}

export function Receipt() {
  const navigate = useNavigate();
  const { orderId = "" } = useParams();
  const { user } = useSession();
  const resource = useResource(() => api<Order>("/orders/" + encodeURIComponent(orderId)), [orderId, user!.id]);
  if (!resource.data) return <State resource={resource} />;
  const order = resource.data;
  const confirmed = order.status === "confirmed";
  return <>
    <Link className="text-link checkout-back" to="/courses"><ArrowLeft size={16} /> Lịch sử đơn</Link>
    <Heading title={confirmed ? "Đã xác nhận thanh toán" : orderStatus[order.status]} />
    <section className="card checkout-panel checkout-receipt">
      <div className="checkout-item">{confirmed && <CheckCircle2 />}<h2>{order.title}</h2></div>
      <dl className="checkout-details">
        <dt>Mã đơn</dt><dd>{order.id}</dd>
        {order.contactName && <><dt>Họ tên</dt><dd>{order.contactName}</dd></>}
        {order.contactEmail && <><dt>Email liên hệ</dt><dd>{order.contactEmail}</dd></>}
        {order.paymentMethod && <><dt>Phương thức thanh toán</dt><dd>{order.paymentMethod.label}</dd></>}
        <dt>Tổng tiền</dt><dd>{order.amountVnd == null ? "Chưa ghi nhận" : formatPrice(order.amountVnd)}</dd>
      </dl>
      {confirmed && <div className="inline">
        <button type="button" className="button secondary" onClick={() => navigate(-1)}>Xác nhận</button>
        <Link className="button" to={order.kind === "course" ? "/group" : "/reviews"}>
          {order.kind === "course" ? "Vào khóa của tôi" : "Gửi bài chấm"}
        </Link>
      </div>}
    </section>
  </>;
}
