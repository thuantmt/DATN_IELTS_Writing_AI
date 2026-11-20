import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Check,
  PenLine,
  Sparkles,
  MessageSquare,
  FileCheck2,
} from "lucide-react";
import { Badge } from "../../shared/components/ui";
export function PublicHome() {
  return (
    <div className="public-shell">
      <PublicHeader />
      <main className="public-main">
        <div className="public-hero">
          <Badge>IELTS ACADEMIC WRITING</Badge>
          <h1>
            Viết bằng ý tưởng của bạn.
            <br />
            <em>Tiến bộ qua từng cuộc trò chuyện.</em>
          </h1>
          <p>
            Không chỉ biết bài viết được bao nhiêu điểm. Hiểu vì sao, hỏi lại
            khi chưa rõ và từng bước viết tốt hơn.
          </p>
          <div className="inline">
            <Link className="button" to="/register">
              Bắt đầu luyện viết <ArrowRight size={17} />
            </Link>
            <Link className="button secondary" to="/">
              Khám phá bản demo
            </Link>
          </div>
          <small>Giao diện thử nghiệm · AI và thanh toán mô phỏng</small>
        </div>
        <div className="public-features">
          {[
            [
              PenLine,
              "Một không gian để tập trung",
              "Đề Task 1 và Task 2, dàn ý, bản nháp và phiên bản bài viết.",
            ],
            [
              MessageSquare,
              "Phản hồi có thể hỏi lại",
              "Chọn đoạn, hiểu nhận xét và tự tìm cách sửa qua hội thoại.",
            ],
            [
              FileCheck2,
              "Thêm góc nhìn từ giảng viên",
              "Chấm từng bài theo lượt hoặc học theo khóa có hướng dẫn.",
            ],
          ].map(([Icon, title, text], i) => {
            const I = Icon as typeof PenLine;
            return (
              <div className="card" key={i}>
                <I size={25} />
                <h3>{String(title)}</h3>
                <p>{String(text)}</p>
              </div>
            );
          })}
        </div>
        <div className="public-course">
          <div>
            <span className="eyebrow">BẠN CHỌN NHỊP ĐỘ CỦA MÌNH</span>
            <h2>Tự luyện với AI, hoặc học có hướng dẫn.</h2>
            <p>
              Không cần mua khóa để bắt đầu. Chỉ mua lượt khi bạn muốn giảng
              viên chấm một bản viết.
            </p>
          </div>
          <Link className="button secondary" to="/courses">
            Xem quyền lợi <ArrowRight size={16} />
          </Link>
        </div>
      </main>
      <footer className="public-footer">
        Đồ án luyện IELTS Writing · Bản giao diện demo
      </footer>
    </div>
  );
}
function PublicHeader() {
  return (
    <header className="public-header">
      <Link className="brand" to="/welcome">
        <span className="brand-mark">
          <PenLine size={21} />
        </span>
        <span>Trang giới thiệu</span>
      </Link>
      <nav>
        <Link to="/practice">Kho đề</Link>
        <Link to="/courses">Khóa luyện</Link>
        <Link className="button secondary" to="/login">
          Đăng nhập
        </Link>
      </nav>
    </header>
  );
}
export function Auth({ kind }: { kind: "login" | "register" | "forgot" }) {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [done, setDone] = useState(false);
  const title =
    kind === "login"
      ? "Chào mừng bạn trở lại."
      : kind === "register"
        ? "Bắt đầu hành trình viết."
        : "Tìm lại lối vào không gian viết.";
  return (
    <div className="public-shell">
      <PublicHeader />
      <div className="auth-layout">
        <section className="auth-story">
          <span className="sparkle-box">
            <Sparkles size={25} />
          </span>
          <h1>
            Một ý tưởng hay
            <br />
            xứng đáng được
            <br />
            <em>diễn đạt tốt.</em>
          </h1>
          <p>
            Viết, hỏi và thử lại. Mỗi cuộc trò chuyện giúp bạn hiểu bài viết của
            mình hơn.
          </p>
          <div className="auth-benefits">
            <span>
              <Check size={16} /> Luyện Academic Task 1 & 2
            </span>
            <span>
              <Check size={16} /> Giữ lại từng phiên bản
            </span>
            <span>
              <Check size={16} /> Theo dõi tiến bộ của riêng bạn
            </span>
          </div>
        </section>
        <section className="card auth-card">
          <h2>{title}</h2>
          <p>
            {kind === "register"
              ? "Tạo tài khoản người học để bắt đầu."
              : kind === "forgot"
                ? "Nhập email bạn đã dùng để đăng ký."
                : "Tiếp tục từ nơi bạn đã dừng lại."}
          </p>
          <div className="notice warning">
            Biểu mẫu demo. Chưa có xác thực hoặc gửi email thật; không nhập mật
            khẩu đang sử dụng.
          </div>
          {done ? (
            <div role="status">
              <h3>Đã kiểm tra biểu mẫu hợp lệ</h3>
              <p>
                {kind === "forgot"
                  ? "Trong bản hoàn chỉnh, hệ thống sẽ gửi hướng dẫn nếu email phù hợp. Bản demo chưa gửi email."
                  : "Bản demo không tạo tài khoản thật hoặc lưu mật khẩu. Bạn có thể xem trước không gian người học bằng dữ liệu mẫu."}
              </p>
              <Link className="button full" to="/">
                Vào không gian mẫu
              </Link>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (kind === "login") {
                  setPassword("");
                  nav("/");
                } else {
                  setPassword("");
                  setDone(true);
                }
              }}
            >
              {kind === "register" && (
                <label className="field">
                  Tên hiển thị
                  <input
                    autoComplete="off"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </label>
              )}
              <label className="field">
                Email
                <input
                  type="email"
                  autoComplete="off"
                  placeholder="ban@example.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>
              {kind !== "forgot" && (
                <label className="field">
                  Mật khẩu mẫu
                  <input
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    placeholder="Ít nhất 8 ký tự"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </label>
              )}
              {kind === "login" && (
                <Link className="text-link auth-forgot" to="/forgot-password">
                  Quên mật khẩu?
                </Link>
              )}
              <button className="button full">
                {kind === "login"
                  ? "Đăng nhập mô phỏng"
                  : kind === "register"
                    ? "Thử đăng ký"
                    : "Thử yêu cầu khôi phục"}
                <ArrowRight size={16} />
              </button>
            </form>
          )}
          <p className="auth-bottom">
            {kind === "login" ? (
              <>
                Chưa có tài khoản?{" "}
                <Link className="text-link" to="/register">
                  Đăng ký
                </Link>
              </>
            ) : (
              <Link className="text-link" to="/login">
                Quay lại đăng nhập
              </Link>
            )}
          </p>
        </section>
      </div>
    </div>
  );
}
