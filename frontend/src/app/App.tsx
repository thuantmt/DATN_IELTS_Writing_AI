import { WorkspaceRoutes } from "./routes";
import { useState } from "react";
import {
  Link,
  NavLink,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  ArrowUpRight,
  BookOpen,
  ChartNoAxesCombined,
  ClipboardCheck,
  FileText,
  GraduationCap,
  HelpCircle,
  LayoutDashboard,
  Menu,
  MessageSquare,
  PanelTop,
  PenLine,
  Settings2,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
  X,
} from "lucide-react";
import { PublicHome, Auth, PublicHeader } from "../features/auth/Public";
import Practice from "../features/practice/Practice";
import Courses from "../features/courses/Courses";
import { useSession } from "../shared/api/session";
import { api } from "../shared/api/client";
import { afterLogin,canOpen,homeFor } from "./access";
const menus = {
  learner: [
    {
      section: "KHÔNG GIAN HỌC TẬP",
      items: [
        ["/", "Tổng quan", LayoutDashboard],
        ["/practice", "Kho đề luyện viết", PenLine],
        ["/assessment", "Kiểm tra trình độ", Target],
        ["/history", "Bài viết của tôi", FileText],
        ["/progress", "Tiến độ của tôi", ChartNoAxesCombined],
      ],
    },
    {
      section: "HỌC CÙNG GIẢNG VIÊN",
      items: [
        ["/courses", "Khóa luyện & lượt chấm", GraduationCap],
        ["/group", "Khóa của tôi", BookOpen],
        ["/reviews", "Bài gửi giảng viên", ClipboardCheck],
      ],
    },
  ],
  teacher: [
    {
      section: "GIẢNG DẠY",
      items: [
        ["/teacher", "Hàng chờ chấm bài", ClipboardCheck],
        ["/teacher/group", "Nhóm học phụ trách", Users],
        ["/teacher/content", "Biên soạn & phản biện", BookOpen],
      ],
    },
  ],
  admin: [
    {
      section: "VẬN HÀNH",
      items: [
        ["/admin", "Tổng quan hệ thống", LayoutDashboard],
        ["/admin/users", "Người dùng & quyền", Users],
        ["/admin/content", "Quản lý đề luyện", BookOpen],
        ["/admin/reviews", "Điều phối chấm bài", ClipboardCheck],
        ["/admin/settings", "Sản phẩm & cấu hình", Settings2],
        ["/admin/support", "Phiếu báo lỗi", MessageSquare],
      ],
    },
  ],
};
export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const {user,loading,error,refresh,changed}=useSession();
  const [mobile,setMobile]=useState(false);
  const [logoutError,setLogoutError]=useState("");
  const [loggingOut,setLoggingOut]=useState(false);
  const path=location.pathname;
  if(loading || (error && !user)) return <main className="public-main"><p role="status">{error||"Đang kiểm tra phiên đăng nhập…"}</p>{error&&<button className="button secondary" onClick={()=>refresh()}>Thử lại</button>}</main>;
  if(path==="/welcome" || (!user && path==="/")) return <PublicHome/>;
  const forms:Record<string,"login"|"register"|"forgot"|"reset"|undefined>={"/login":"login","/register":"register","/forgot-password":"forgot","/reset-password":"reset"};
  const authKind=forms[path];
  if(authKind) return user && authKind!=="reset" ? <Navigate to={afterLogin(location.state?.from ?? new URLSearchParams(location.search).get("next"),user.role)} replace/> : <Auth key={authKind} kind={authKind}/>;
  if(!user && (path==="/practice" || path==="/courses")) return <div className="public-shell"><PublicHeader/><main className="main-content">{path==="/practice"?<Practice/>:<Courses/>}</main></div>;
  if(!user) return <Navigate to="/login" replace state={{from:path+location.search}}/>;
  const role=user.role;
  if(path==="/"&&role!=="learner") return <Navigate to={homeFor(role)} replace/>;
  const allowed=canOpen(path,role);
  const initials=user.displayName.trim().split(/\s+/).slice(-2).map(n=>n.charAt(0)).join("").toUpperCase();
  async function logout(){
    setLoggingOut(true);setLogoutError("");
    try{await api("/auth/logout",{method:"POST"});changed();await refresh();navigate("/welcome",{replace:true});}
    catch(e){setLogoutError((e as Error).message);}finally{setLoggingOut(false);}
  }
  const flat = menus[role].flatMap((s) => s.items);
  const title =
    flat.find((m) => m[0] === location.pathname)?.[1] || "Không gian viết";
  const label = {
    learner: "Người học",
    teacher: "Giảng viên",
    admin: "Quản trị viên",
  };
  return (
    <div className="app-shell">
      {mobile && (
        <div className="sidebar-backdrop" onClick={() => setMobile(false)} />
      )}
      <aside className={"sidebar " + (mobile ? "open" : "")}>
        <Link className="brand" to="/" onClick={() => setMobile(false)}>
          <span className="brand-mark">
            <PenLine size={21} />
          </span>
          <span>Tổng quan</span>
        </Link>
        <button
          className="mobile-close icon-button"
          aria-label="Đóng menu"
          onClick={() => setMobile(false)}
        >
          <X />
        </button>
        <div className="workspace-label">
          <span className="small-icon">
            <PanelTop size={16} />
          </span>
          <div>
            <strong>
              Không gian{" "}
              {role === "learner"
                ? "luyện viết"
                : role === "teacher"
                  ? "giảng dạy"
                  : "quản trị"}
            </strong>
            <small>Academic Writing</small>
          </div>
        </div>
        <nav>
          {menus[role].map((section) => (
            <div className="nav-section" key={section.section}>
              <div className="nav-label">{section.section}</div>
              {section.items.map(([href, text, Icon]) => {
                const I = Icon as typeof PenLine;
                return (
                  <NavLink
                    key={String(href)}
                    end
                    to={String(href)}
                    onClick={() => setMobile(false)}
                    className={({ isActive }) =>
                      "nav-item " + (isActive ? "active" : "")
                    }
                  >
                    <I size={18} />
                    <span>{String(text)}</span>
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>
        {role === "learner" && (
          <div className="sidebar-tip">
            <span className="sidebar-tip-icon">
              <Sparkles size={17} />
            </span>
            <h4>Viết có định hướng</h4>
            <p>
              Một lộ trình nhỏ cho
              <br />
              mục tiêu lớn của bạn.
            </p>
            <Link to="/courses">
              Khám phá khóa luyện <ArrowUpRight size={15} />
            </Link>
          </div>
        )}
        <div className="sidebar-bottom">
          <Link
            className="nav-item"
            to={role === "admin" ? "/admin/support" : "/support"}
            onClick={() => setMobile(false)}
          >
            <HelpCircle size={18} />
            Trợ giúp & phản hồi
          </Link>
          <div className="sidebar-profile">
            <div className="avatar">
              {initials}
            </div>
            <div>
              <strong>{user.displayName}</strong>
              <small>{label[role]}</small>
            </div>
          </div>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <button
              className="icon-button mobile-menu"
              aria-label="Mở menu"
              onClick={() => setMobile(true)}
            >
              <Menu size={22} />
            </button>
            <strong>{String(title)}</strong>
          </div>
          <div className="header-right">
            {logoutError && <span role="alert">{logoutError}</span>}
            <button className="button secondary" disabled={loggingOut} onClick={logout}>Đăng xuất</button>
            <div className="avatar small-avatar">
              {initials}
            </div>
          </div>
        </header>
        <main
          className={
            location.pathname.startsWith("/write")
              ? "main-content writer-content"
              : "main-content"
          }
        >
          {error && <p className="notice warning" role="alert">{error} <button className="text-link" onClick={()=>refresh()}>Kết nối lại</button></p>}
          {allowed ? <WorkspaceRoutes key={user.id}/> : <section className="card"><h2>403 · Không có quyền truy cập</h2><Link to={homeFor(role)}>Về tổng quan</Link></section>}
          <footer className="page-footer">
            <Link to="/welcome">Trang giới thiệu ↗</Link>
            <span>
              <ShieldCheck size={13} />
              WritePath · IELTS Academic Writing
            </span>
          </footer>
        </main>
      </div>
    </div>
  );
}
