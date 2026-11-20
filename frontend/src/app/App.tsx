import { WorkspaceRoutes } from "./routes";
import { useState } from "react";
import {
  Link,
  NavLink,
  Navigate,
  Route,
  Routes,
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
import Dashboard from "../features/dashboard/Dashboard";
import { PublicHome, Auth } from "../features/auth/Public";
import Practice from "../features/practice/Practice";
import Writer from "../features/practice/Writer";
import Courses from "../features/courses/Courses";
import Reviews from "../features/reviews/Reviews";
import {
  Assessment,
  Group,
  History,
  Progress
} from "../features/learning/Learning";
import {
  AdminOverview,
  AdminReviews,
  AdminUsers,
  Content,
  Settings,
  Support,
  TeacherGroup,
  TeacherQueue,
} from "../features/management/Management";
import { useStore } from "../shared/api/demoStore";
import type { Role } from "../shared/domain/types";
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
  const { state } = useStore();
  const [mobile, setMobile] = useState(false);
  const role: Role = location.pathname.startsWith("/admin")
    ? "admin"
    : location.pathname.startsWith("/teacher")
      ? "teacher"
      : "learner";
  const flat = menus[role].flatMap((s) => s.items);
  const title =
    flat.find((m) => m[0] === location.pathname)?.[1] || "Không gian viết";
  const names = {
    learner: "Minh Anh",
    teacher: "Nguyễn Hà",
    admin: "Quản trị viên",
  };
  const label = {
    learner: "Người học",
    teacher: "Giảng viên",
    admin: "Quản trị viên",
  };
  if (
    ["/welcome", "/login", "/register", "/forgot-password"].includes(
      location.pathname,
    )
  )
    return (
      <Routes>
        <Route path="/welcome" element={<PublicHome />} />
        <Route path="/login" element={<Auth key="login" kind="login" />} />
        <Route
          path="/register"
          element={<Auth key="register" kind="register" />}
        />
        <Route
          path="/forgot-password"
          element={<Auth key="forgot" kind="forgot" />}
        />
      </Routes>
    );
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
                    {href === "/reviews" &&
                      state.reviews.some((r) => r.status === "returned") && (
                        <span className="nav-count">
                          {
                            state.reviews.filter((r) => r.status === "returned")
                              .length
                          }
                        </span>
                      )}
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
              {role === "learner" ? "MA" : role === "teacher" ? "NH" : "QT"}
            </div>
            <div>
              <strong>{names[role]}</strong>
              <small>Tài khoản mẫu · {label[role]}</small>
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
            <span className="demo-label">
              <span />
              Bản giao diện demo
            </span>
            <label className="role-switch">
              <span>Xem vai trò</span>
              <select
                aria-label="Xem vai trò"
                value={role}
                onChange={(e) => {
                  navigate(
                    e.target.value === "learner"
                      ? "/"
                      : e.target.value === "teacher"
                        ? "/teacher"
                        : "/admin",
                  );
                  setMobile(false);
                }}
              >
                <option value="learner">Người học</option>
                <option value="teacher">Giảng viên</option>
                <option value="admin">Quản trị viên</option>
              </select>
            </label>
            <div className="avatar small-avatar">
              {role === "learner" ? "MA" : role === "teacher" ? "NH" : "QT"}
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
          <WorkspaceRoutes />
          <footer className="page-footer">
            <Link to="/welcome">Trang giới thiệu ↗</Link>
            <span>
              <ShieldCheck size={13} />
              Dữ liệu demo lưu trên trình duyệt của bạn
            </span>
          </footer>
        </main>
      </div>
    </div>
  );
}
