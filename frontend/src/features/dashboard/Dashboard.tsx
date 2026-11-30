import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  PenLine,
  Target,
  TrendingUp,
  GraduationCap,
} from "lucide-react";
import { api } from "../../shared/api/client";
import { useSession } from "../../shared/api/session";
import { LoadState, useResource, type Attempt, type ProgressData, type Question } from "../practice/api";
import {
  Badge,
  Heading,
  SectionTitle,
} from "../../shared/components/ui";
const loadDashboard = async () => {
  const [essays,questions,progress]=await Promise.all([
    api<{items:Attempt[]}>("/essays"),api<{items:Question[]}>("/questions"),api<ProgressData>("/me/progress")
  ]);
  return {essays:essays.items,questions:questions.items,progress};
};

const illustrationUrl = new URL(
  "../../assets/writing-notebook.webp",
  import.meta.url,
).href;

export default function Dashboard() {
  const {user}=useSession();
  const {value:state,...loading}=useResource(user?.id || "",loadDashboard);
  if (!state) return <LoadState {...loading}/>;
  const {progress}=state;
  const current=state.essays.filter(e=>e.mode==="practice" && e.versions[0]?.draftRevision!==e.draft.revision).sort((a,b)=>Date.parse(b.draft.savedAt)-Date.parse(a.draft.savedAt))[0];
  const question=current?.questionVersion;
  return (
    <>
      <Heading
        title={`Chào ${user?.displayName}`}
        action={
          <Link className="button secondary" to="/assessment">
            <Target size={16} />
            Kiểm tra trình độ
          </Link>
        }
      />
      <section className="study-banner" aria-labelledby="study-title" data-enter>
        <div className="study-copy">
          <span className="study-label"><PenLine size={16}/> IELTS Academic Writing</span>
          <h2 id="study-title">{current ? <>Viết tiếp<br/><em>bài đang dở.</em></> : <>Bắt đầu<br/><em>bài luyện viết.</em></>}</h2>
          <p>{question ? `${question.task} · ${question.title}` : "Chọn một đề Task 1 hoặc Task 2 để bắt đầu buổi luyện hôm nay."}</p>
          <Link className="button" to={current ? `/write/${current.id}` : "/practice"}>
            {current ? "Viết tiếp" : "Chọn đề luyện viết"} <ArrowRight size={17}/>
          </Link>
        </div>
        <img src={illustrationUrl} alt="" width={1152} height={768} fetchPriority="high"/>
      </section>
      <div className="stats-grid">
        <Stat
          icon={<Target />}
          label="Band mục tiêu"
          value={progress.targetBand.toFixed(1)}
          sub="Đích đến của bạn"
          tone="green"
        />
        <Stat
          icon={<PenLine />}
          label="Bài đã luyện"
          value={String(
            progress.questionCount,
          ).padStart(2, "0")}
          sub="Tính theo đề, không theo bản sửa"
          tone="blue"
        />
        <Stat
          icon={<BookOpen />}
          label="Bản viết đã lưu"
          value={String(progress.versionCount).padStart(2, "0")}
          sub="Sẵn sàng xem lại và cải thiện"
          tone="orange"
        />
        <Stat
          icon={<GraduationCap />}
          label="Lượt chấm còn lại"
          value={String(
            progress.singleCredits +
              progress.courseCredits,
          ).padStart(2, "0")}
          sub={`${progress.singleCredits} lượt lẻ · ${progress.courseCredits} lượt khóa`}
          tone="purple"
        />
      </div>
      <div className="dashboard-columns">
        <div>
          <SectionTitle title="Đề luyện gợi ý" action={<Link className="text-link" to="/practice">Kho đề <ArrowRight size={15}/></Link>}/>
          <div className="recommend-grid">
            {progress.recommendations.map(r=><div className="card recommendation" key={r.code}>
              <Badge>{r.code}</Badge><h3>{r.focus}</h3><p>{r.title} · “{r.evidence}”</p>
              <Link className="text-link" to={r.next?'/practice?question='+r.next.questionId:'/history'}>{r.next?.title || 'Xem lại các bài đã viết'} <ArrowRight size={15}/></Link>
            </div>)}
            {!progress.recommendations.length && state.questions
              .filter((q) => !q.premium)
              .slice(0, 2)
              .map((q, i) => (
                <Link
                  to={`/practice?question=${q.questionId}`}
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
              <h3>Từng bước đến band {progress.targetBand.toFixed(1)}</h3>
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
          <Link className="text-link study-history" to="/history">Xem các bài đã viết <ArrowRight size={15}/></Link>
        </aside>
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
