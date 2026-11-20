import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Clock3,
  Flame,
  PenLine,
  Target,
  TrendingUp,
  GraduationCap,
} from "lucide-react";
import { useStore } from "../../shared/api/demoStore";
import {
  Badge,
  Heading,
  SectionTitle,
  DateLabel
} from "../../shared/components/ui";
import { activeCourse } from "../../shared/domain/rules";

const illustrationUrl = new URL(
  "../../assets/writepath-illustration.webp",
  import.meta.url,
).href;

export default function Dashboard() {
  const { state } = useStore();
  const drafts = Object.values(state.drafts);
  const current = drafts.find((d) => !d.locked);
  const question = state.questions.find((q) => q.id === current?.questionId);
  return (
    <>
      <Heading
        eyebrow="KHÔNG GIAN CỦA BẠN"
        title="Chào Minh Anh, viết tốt hơn mỗi ngày."
        description="Một ý tưởng rõ ràng. Một đoạn viết tốt hơn. Một bước gần mục tiêu."
        action={
          <Link className="button secondary" to="/assessment">
            <Target size={16} />
            Kiểm tra trình độ
          </Link>
        }
      />
      <section className="hero">
        <div className="hero-copy">
          <h2>
            Viết rõ ý.
            <br />
            <em>Sửa đúng chỗ.</em>
          </h2>
          <p>Luyện Task 1 &amp; 2, hỏi AI ngay trên đoạn viết và tự sửa bài.</p>
          <Link className="button light" to="/practice">
            Bắt đầu luyện viết <ArrowRight size={17} />
          </Link>
        </div>
        <img
          className="hero-art"
          src={illustrationUrl}
          width={1129}
          height={724}
          alt="Ví dụ sửa câu “Buses are good.” thành “Buses reduce traffic.”"
        />
      </section>
      <div className="stats-grid">
        <Stat
          icon={<Target />}
          label="Band mục tiêu"
          value={state.target.toFixed(1)}
          sub="Đích đến của bạn"
          tone="green"
        />
        <Stat
          icon={<PenLine />}
          label="Bài đã luyện"
          value={String(
            new Set(state.versions.map((v) => v.essayId)).size,
          ).padStart(2, "0")}
          sub="Tính theo đề, không theo bản sửa"
          tone="blue"
        />
        <Stat
          icon={<BookOpen />}
          label="Bản viết đã lưu"
          value={String(state.versions.length).padStart(2, "0")}
          sub="Sẵn sàng xem lại và cải thiện"
          tone="orange"
        />
        <Stat
          icon={<GraduationCap />}
          label="Lượt chấm còn lại"
          value={String(
            state.singleCredits +
              (activeCourse(state) ? state.enrollment!.credits : 0),
          ).padStart(2, "0")}
          sub={`${state.singleCredits} lượt lẻ · ${activeCourse(state) ? state.enrollment!.credits : 0} lượt khóa`}
          tone="purple"
        />
      </div>
      <div className="dashboard-columns">
        <div>
          <SectionTitle
            title="Tiếp nối cảm hứng viết"
            action={
              <Link className="text-link" to="/history">
                Tất cả bài viết <ArrowRight size={15} />
              </Link>
            }
          />
          <div className="card continue-card">
            <div className="continue-icon">
              <PenLine size={23} />
            </div>
            <div className="grow">
              <div className="inline">
                <Badge tone="neutral">{question?.task || "Task 2"}</Badge>
                <span className="muted small">
                  {question?.type || "Opinion"}
                </span>
                <span className="draft-dot">Bản nháp</span>
              </div>
              <h3>{question?.title || "Bắt đầu bài viết đầu tiên"}</h3>
              <p>
                {current
                  ? `${current.text.trim().split(/\s+/).filter(Boolean).length} từ · Đã lưu trên trình duyệt`
                  : "Chọn một chủ đề bạn muốn khám phá."}
              </p>
              <Link
                className="text-link"
                to={question ? `/write/${question.id}` : "/practice"}
              >
                Tiếp tục viết <ArrowRight size={15} />
              </Link>
            </div>
          </div>
          <SectionTitle
            title="Gợi ý cho buổi luyện hôm nay"
            action={<Badge tone="neutral">20–40 phút</Badge>}
          />
          <div className="recommend-grid">
            {state.questions
              .filter((q) => q.status === "published" && !q.premium)
              .slice(1, 3)
              .map((q, i) => (
                <Link
                  to={`/write/${q.id}`}
                  className="card recommendation"
                  key={q.id}
                >
                  <div className={"topic-icon " + (i ? "peach" : "sage")}>
                    {i ? <BookOpen size={22} /> : <TrendingUp size={22} />}
                  </div>
                  <div className="inline">
                    <Badge tone="neutral">{q.task}</Badge>
                    <span className="small muted">{q.type}</span>
                  </div>
                  <h3>{q.title}</h3>
                  <div className="recommend-bottom">
                    <span>{q.topic}</span>
                    <ArrowUpRight size={20} />
                  </div>
                </Link>
              ))}
          </div>
        </div>
        <aside>
          <SectionTitle title="Lộ trình của bạn" />
          <div className="card journey-card">
            <div className="inline">
              <div className="small-icon">
                <Target size={19} />
              </div>
              <h3>Từng bước đến band {state.target.toFixed(1)}</h3>
            </div>
            <div className="journey-item">
              <span className="step-number">1</span>
              <div>
                <strong>Hiểu điểm xuất phát</strong>
                <p>Làm bài đầu vào độc lập.</p>
                <Link className="text-link" to="/assessment">
                  Bắt đầu kiểm tra <ArrowRight size={14} />
                </Link>
              </div>
            </div>
            <div className="journey-item">
              <span className="step-number active">2</span>
              <div>
                <strong>Viết, hiểu và chỉnh sửa</strong>
                <p>Hỏi AI về câu bạn muốn cải thiện.</p>
                <Link className="text-link" to="/practice">
                  Chọn đề luyện <ArrowRight size={14} />
                </Link>
              </div>
            </div>
            <div className="journey-item last">
              <span className="step-number">3</span>
              <div>
                <strong>Nhìn lại sự tiến bộ</strong>
                <p>So sánh kết quả trên đề mới.</p>
                <Link className="text-link" to="/progress">
                  Xem tiến độ <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
          <div className="tip-card">
            <Flame size={20} />
            <div>
              <strong>Đều đặn hơn, vững vàng hơn.</strong>
              <p>
                Dành một buổi ngắn để sửa một đoạn. Bạn không cần viết lại cả
                bài mỗi ngày.
              </p>
            </div>
          </div>
        </aside>
      </div>
      <div className="bottom-note">
        <Clock3 size={14} /> Dữ liệu minh họa · Lần lưu nháp gần nhất:{" "}
        {current ? <DateLabel date={current.savedAt} /> : "Chưa có"}
      </div>
    </>
  );
}
function Stat({
  icon,
  label,
  value,
  sub,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub: string;
  tone: string;
}) {
  return (
    <div className="card stat">
      <div className="stat-top">
        <span>{label}</span>
        <span className={"stat-icon " + tone}>{icon}</span>
      </div>
      <strong>{value}</strong>
      <p>{sub}</p>
    </div>
  );
}
