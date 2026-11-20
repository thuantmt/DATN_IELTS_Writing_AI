import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Check,
  GraduationCap,
  LockKeyhole,
  Ticket,
  Users,
  CalendarDays,
} from "lucide-react";
import { useStore } from "../../shared/api/demoStore";
import { activeCourse, completeOrder } from "../../shared/domain/rules";
import {
  Heading,
  Badge,
  Modal,
  DateLabel,
  SectionTitle,
} from "../../shared/components/ui";
export default function Courses() {
  const { state, update, toast } = useStore();
  const [product, setProduct] = useState<"single" | "course" | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);
  const active = activeCourse(state);
  function open(p: "single" | "course") {
    setProduct(p);
    setOrderId(null);
  }
  function create() {
    const id = "order-" + crypto.randomUUID();
    update((s) => ({
      ...s,
      orders: [
        {
          id,
          product: product!,
          status: "pending",
          createdAt: new Date().toISOString(),
        },
        ...s.orders,
      ],
    }));
    setOrderId(id);
  }
  function pay(success: boolean) {
    update((s) => completeOrder(s, orderId!, success));
    setProduct(null);
    toast(
      success
        ? "Đơn mô phỏng thành công. Quyền lợi đã được cấp."
        : "Đơn mô phỏng thất bại. Không cấp lượt hay quyền vào khóa.",
    );
  }
  return (
    <>
      <Heading
        eyebrow="HỌC THEO CÁCH CỦA BẠN"
        title="Tự luyện mỗi ngày. Có hướng dẫn khi cần."
        description="AI đồng hành trong mọi buổi luyện. Giảng viên giúp bạn nhìn sâu hơn vào bài viết."
      />
      <div className="notice">
        <Ticket size={18} />
        <span>
          <strong>Thanh toán mô phỏng — không thu tiền thật.</strong> Giá bên
          dưới chỉ để minh họa đồ án.
        </span>
      </div>
      <div className="product-grid">
        <div className="card product">
          <div className="product-icon">
            <Ticket size={26} />
          </div>
          <Badge tone="neutral">LINH HOẠT</Badge>
          <h2>Một góc nhìn chuyên sâu</h2>
          <p>
            Gửi riêng một bài cho giảng viên, khi bạn muốn biết mình nên sửa
            điều gì.
          </p>
          <div className="price">
            49.000₫ <span>/ lượt mẫu</span>
          </div>
          <ul className="benefits">
            {[
              "1 phiên bản của 1 Task 1 hoặc Task 2",
              "4 điểm tiêu chí, dẫn chứng và gợi ý sửa",
              "Dự kiến trả trong 48 giờ",
              "Lượt lẻ trong demo không hết hạn",
              "Không bao gồm nhóm học hoặc đề riêng",
            ].map((x) => (
              <li key={x}>
                <Check size={16} />
                {x}
              </li>
            ))}
          </ul>
          <button
            className="button secondary full"
            onClick={() => open("single")}
          >
            Mua lượt mô phỏng <ArrowRight size={16} />
          </button>
          <small>Bạn đang có {state.singleCredits} lượt chấm lẻ.</small>
        </div>
        <div className="card product featured">
          <div className="product-icon">
            <GraduationCap size={26} />
          </div>
          <Badge>KHÓA CÓ HƯỚNG DẪN</Badge>
          <h2>Writing Foundation</h2>
          <p>
            Một lộ trình Task 2 gọn gàng, từ phát triển ý đến hoàn thiện một bài
            viết.
          </p>
          <div className="price">
            299.000₫ <span>/ khóa mẫu</span>
          </div>
          <ul className="benefits">
            {[
              `${state.config.courseDays} ngày · 4 bài luyện theo tuần`,
              `${state.config.courseCredits} lượt giảng viên chấm Task 2`,
              "Nhóm học với giảng viên Nguyễn Hà",
              "Đề riêng và theo dõi bài tập theo tuần",
              "Giữ lại bài và nhận xét sau khi hết khóa",
            ].map((x) => (
              <li key={x}>
                <Check size={16} />
                {x}
              </li>
            ))}
          </ul>
          {active ? (
            <Link className="button full" to="/group">
              Vào khóa của tôi <ArrowRight size={16} />
            </Link>
          ) : (
            <button className="button full" onClick={() => open("course")}>
              Ghi danh mô phỏng <ArrowRight size={16} />
            </button>
          )}
          <small>
            {active ? (
              <>
                Còn {state.enrollment!.credits} lượt · Hết hạn{" "}
                <DateLabel date={state.enrollment!.expiresAt} />
              </>
            ) : (
              "Lượt khóa hết hiệu lực cùng thời hạn khóa."
            )}
          </small>
        </div>
      </div>
      <div className="card explain-card">
        <h3>Một lượt chấm bao gồm những gì?</h3>
        <p>
          Giảng viên chấm một phiên bản của một Task. Bạn có thể tự sửa và hỏi
          AI mà không mất lượt. Nếu muốn giảng viên chấm bản sửa mới, bạn cần
          dùng lượt mới.
        </p>
        <div className="info-columns">
          <div>
            <Check size={18} />
            <strong>Gửi thành công mới trừ lượt</strong>
            <p>Mua lượt chưa phải sử dụng lượt.</p>
          </div>
          <div>
            <CalendarDays size={18} />
            <strong>Đã nhận bài thì vẫn trả bài</strong>
            <p>Khóa hết hạn không hủy bài đã gửi hợp lệ.</p>
          </div>
          <div>
            <Users size={18} />
            <strong>Nộp bài nhóm là thao tác riêng</strong>
            <p>Không tự gửi chấm hoặc tiêu hao lượt.</p>
          </div>
        </div>
      </div>
      <SectionTitle title="Lịch sử đơn mô phỏng" />
      {!state.orders.length ? (
        <p className="muted">Bạn chưa có đơn nào.</p>
      ) : (
        <div className="card table-scroll">
          <table>
            <thead>
              <tr>
                <th>Sản phẩm</th>
                <th>Ngày tạo</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {state.orders.map((o) => (
                <tr key={o.id}>
                  <td>
                    {o.product === "single"
                      ? "1 lượt chấm lẻ"
                      : "Writing Foundation"}
                  </td>
                  <td>
                    <DateLabel date={o.createdAt} />
                  </td>
                  <td>
                    <Badge
                      tone={
                        o.status === "success"
                          ? "green"
                          : o.status === "failed"
                            ? "red"
                            : "gold"
                      }
                    >
                      {o.status === "success"
                        ? "Thành công"
                        : o.status === "failed"
                          ? "Thất bại"
                          : "Chờ xử lý"}
                    </Badge>
                  </td>
                  <td>
                    {o.status === "pending" ? (
                      <button
                        className="text-link"
                        onClick={() => {
                          setProduct(o.product);
                          setOrderId(o.id);
                        }}
                      >
                        Tiếp tục
                      </button>
                    ) : (
                      "Không thu tiền thật"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {product && (
        <Modal
          title={
            product === "single"
              ? "Xác nhận mua 1 lượt chấm"
              : "Ghi danh Writing Foundation"
          }
          onClose={() => setProduct(null)}
        >
          <div className="notice warning">
            <LockKeyhole size={18} />
            Thanh toán mô phỏng — không thu tiền thật.
          </div>
          <p>
            {product === "single"
              ? "Một lượt cho một phiên bản của một Task. Không mở quyền vào nhóm học."
              : `${state.config.courseDays} ngày truy cập khóa Task 2, nhóm học và ${state.config.courseCredits} lượt chấm thuộc khóa. Bắt đầu từ lúc đơn thành công.`}
          </p>
          <p>
            Giảng viên phụ trách: Nguyễn Hà. Hạn trả dự kiến: 48 giờ sau khi gửi
            bài. Tự sửa và hỏi AI không tiêu hao lượt.
          </p>
          <div className="modal-actions">
            {!orderId ? (
              <>
                <button
                  className="button secondary"
                  onClick={() => setProduct(null)}
                >
                  Quay lại
                </button>
                <button className="button" onClick={create}>
                  Tạo đơn mô phỏng
                </button>
              </>
            ) : (
              <>
                <button className="button secondary" onClick={() => pay(false)}>
                  Mô phỏng thất bại
                </button>
                <button className="button" onClick={() => pay(true)}>
                  Mô phỏng thành công
                </button>
              </>
            )}
          </div>
        </Modal>
      )}
    </>
  );
}
