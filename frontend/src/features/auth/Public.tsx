import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Check,
  PenLine,
  Sparkles,
  MessageSquare,
  FileCheck2,
} from "lucide-react";
import { Badge } from "../../shared/components/ui";
import { api } from "../../shared/api/client";
import { useSession } from "../../shared/api/session";
import { afterLogin,homeFor } from "../../app/access";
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
            <Link className="button secondary" to="/practice">
              Xem kho đề
            </Link>
          </div>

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
        Đồ án luyện IELTS Writing
      </footer>
    </div>
  );
}
export function PublicHeader() {
  const {user}=useSession();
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
        <Link className="button secondary" to={user?homeFor(user.role):"/login"}>
          {user?"Không gian của tôi":"Đăng nhập"}
        </Link>
      </nav>
    </header>
  );
}
export function Auth({ kind }: { kind: "login" | "register" | "forgot" | "reset" }) {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [done,setDone]=useState("");
  const [confirm,setConfirm]=useState("");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const location=useLocation();
  const {refresh,changed}=useSession();
  async function submit(e:React.FormEvent){
    e.preventDefault();setError("");setBusy(true);
    try{
      if(kind==="forgot"){
        const data=await api<{message:string}>("/auth/password-reset",{method:"POST",body:{email}});
        setDone(data.message);
      }else if(kind==="reset"){
        await api("/auth/password-reset/confirm",{method:"POST",body:{token:new URLSearchParams(location.search).get("token"),password,confirmPassword:confirm}});
        setDone("Đã đổi mật khẩu. Bạn có thể đăng nhập bằng mật khẩu mới.");
      }else if(kind==="register"){
        await api("/auth/register",{method:"POST",body:{displayName:name,email,password,confirmPassword:confirm}});
        setDone("Đã tạo tài khoản người học. Đăng nhập để bắt đầu viết.");
      }else{
        await api("/auth/login",{method:"POST",body:{email,password}});
        const actor=await refresh();
        if(!actor)throw new Error("Không khôi phục được phiên đăng nhập.");
        changed();nav(afterLogin(location.state?.from ?? new URLSearchParams(location.search).get("next"),actor.role),{replace:true});
      }
      setPassword("");setConfirm("");
    }catch(e){setError((e as Error).message);}finally{setBusy(false);}
  }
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
          {error&&<div className="notice warning" role="alert">{error}</div>}
          {done?<p role="status">{done}</p>:(
            <form onSubmit={submit}>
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
              {kind!=="reset" && (<label className="field">
                Email
                <input
                  type="email"
                  autoComplete="email"
                  placeholder="ban@example.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>)}
              {kind !== "forgot" && (
                <label className="field">
                  Mật khẩu
                  <input
                    type="password"
                    autoComplete={kind==="login"?"current-password":"new-password"}
                    minLength={8}
                    placeholder="Ít nhất 8 ký tự"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </label>
              )}
              {(kind==="register"||kind==="reset") && <label className="field">Xác nhận mật khẩu<input type="password" autoComplete="new-password" value={confirm} required onChange={e=>setConfirm(e.target.value)}/></label>}
              {kind === "login" && (
                <Link className="text-link auth-forgot" to="/forgot-password">
                  Quên mật khẩu?
                </Link>
              )}
              <button className="button full" disabled={busy}>
                {busy ? "Đang gửi…" : kind === "login"
                  ? "Đăng nhập"
                  : kind === "register"
                    ? "Đăng ký"
                    : kind==="reset"?"Đổi mật khẩu":"Gửi yêu cầu khôi phục"}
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
