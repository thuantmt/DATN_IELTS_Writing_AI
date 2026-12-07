import { NotificationBell } from "../features/notifications/Notifications";
import { WorkspaceRoutes } from "./routes";
import { useEffect, useRef, useState } from "react";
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
  const menuTrigger=useRef<HTMLButtonElement>(null);
  const closeMenuButton=useRef<HTMLButtonElement>(null);
  function dismissMenu() {
    setMobile(false);
    requestAnimationFrame(()=>menuTrigger.current?.focus());
  }
  useEffect(()=>{
    if(!mobile)return;
    closeMenuButton.current?.focus();
    const onKey=(event:KeyboardEvent)=>{if(event.key==="Escape")dismissMenu();};
    const wide=window.matchMedia("(min-width:681px)");
    const reset=()=>{if(wide.matches)setMobile(false);};
    document.addEventListener("keydown",onKey);
    wide.addEventListener("change",reset);
    return ()=>{document.removeEventListener("keydown",onKey);wide.removeEventListener("change",reset);};
  },[mobile]);
  const [logoutError,setLogoutError]=useState("");
  const [loggingOut,setLoggingOut]=useState(false);
  const path=location.pathname;
  if(loading || (error && !user)) return <main className="public-main"><p role="status">{error||"Đang kiểm tra phiên đăng nhập…"}</p>{error&&<button className="button secondary" onClick={()=>refresh()}>Thử lại</button>}</main>;
  if(path==="/welcome" || (!user && path==="/")) return <PublicHome/>;
  const forms:Record<string,"login"|"register"|"forgot"|"reset"|undefined>={"/login":"login","/register":"register","/forgot-password":"forgot","/reset-password":"reset"};
  const authKind=forms[path];
  if(authKind) return user && authKind!=="reset" ? <Navigate to={afterLogin(location.state?.from ?? new URLSearchParams(location.search).get("next"),user.role)} replace/> : <Auth key={authKind} kind={authKind}/>;
  if(!user && (path==="/practice" || path==="/courses")) return <div className="public-shell"><PublicHeader/><main className="main-content">{path==="/practice"?<Practice/>:<Courses/>}</main></div>;
  if(!user) return <Navigate to="/login" replace state={{from:path+location.search+location.hash}}/>;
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
    flat.find((m) => m[0] === location.pathname || (m[0]==="/admin/users" && path.startsWith("/admin/users/")))?.[1] || (path.startsWith("/account") ? "Tài khoản của tôi" : path==="/notifications" ? "Thông báo" : "Không gian viết");
  const label = {
    learner: "Người học",
    teacher: "Giảng viên",
    admin: "Quản trị viên",
  };
  return (
    <div className="app-shell" data-role={role}>
      {mobile && (
        <div className="sidebar-backdrop" onClick={dismissMenu} />
      )}
      <aside id="workspace-menu" className={"sidebar " + (mobile ? "open" : "")}>
        <Link className="brand" to="/" onClick={() => setMobile(false)}>
          <span className="brand-mark">
            <PenLine size={21} />
          </span>
          <span>WritePath</span>
        </Link>
        <button
          className="mobile-close icon-button"
          aria-label="Đóng menu"
          ref={closeMenuButton}
          onClick={dismissMenu}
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
                    end={href!=="/admin/users"}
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
            <Link to="/courses" onClick={() => setMobile(false)}>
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
          <NavLink to="/account" className="sidebar-profile" end aria-label="Cài đặt tài khoản"
            title="Cài đặt tài khoản" onClick={() => setMobile(false)}>
            <span className="avatar" aria-hidden="true">
              {initials}
            </span>
            <span className="sidebar-profile-name">
              <strong>{user.displayName}</strong>
              <small>{label[role]}</small>
            </span>
            <Settings2 size={17} className="sidebar-profile-settings" aria-hidden="true" />
          </NavLink>
        </div>
      </aside>
      <div className="main-shell" inert={mobile}>
        <header className="topbar">
          <div className="breadcrumb">
            <button
              className="icon-button mobile-menu"
              aria-label="Mở menu"
              ref={menuTrigger}
              aria-expanded={mobile}
              aria-controls="workspace-menu"
              onClick={() => setMobile(true)}
            >
              <Menu size={22} />
            </button>
            <strong>{String(title)}</strong>
          </div>
          <div className="header-right">
            <NotificationBell key={user.id}/>
            {logoutError && <span role="alert">{logoutError}</span>}
            <button className="button secondary" disabled={loggingOut} onClick={logout}>Đăng xuất</button>
            <Link to="/account" className="avatar small-avatar account-link" aria-label="Tài khoản của tôi" title="Tài khoản của tôi">
              {initials}
            </Link>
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
