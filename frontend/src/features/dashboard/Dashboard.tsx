import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, BookOpen, Check, FileText, GraduationCap, PenLine, Target } from "lucide-react";
import { api } from "../../shared/api/client";
import { getCurrentCourseProgress } from "../../shared/api/groups";
import { useSession } from "../../shared/api/session";
import { DateLabel } from "../../shared/components/ui";
import { loadRows } from "../courses/service";
import { allPages, LoadState, useResource, type Attempt, type ProgressData, type Question } from "../practice/api";
import { DashboardActivity, hasSavedDraft, type DashboardReview } from "./DashboardActivity";
import notebook from "../../assets/writing-notebook.webp";
import "./dashboard.css";

const loadEssays = () => allPages<Attempt>("/essays");
const loadReviews = () => loadRows<DashboardReview>("/review-requests");
const loadProgress = () => api<ProgressData>("/me/progress");
const loadQuestions = () => api<{ items: Question[] }>("/questions");
const number = new Intl.NumberFormat("vi-VN");
const hasBothSubmissions = (exam: ProgressData["assessmentEvaluations"][number]) =>
  exam.tasks.length === 2 && exam.tasks.every(task => task.versionId);

export default function Dashboard() {
  const { user } = useSession();
  const key = user?.id ?? "";
  const essays = useResource(key, loadEssays);
  const reviews = useResource(key, loadReviews);
  const progress = useResource(key, loadProgress);
  const questions = useResource(key, loadQuestions);
  const course = useResource(key, getCurrentCourseProgress);
  const current = essays.value?.filter(hasSavedDraft)
    .sort((a, b) => Date.parse(b.draft.savedAt) - Date.parse(a.draft.savedAt))[0];

  return <div className="learner-dashboard">
    <section className="dash-hero" aria-labelledby="dash-greeting" data-enter>
      <div className="dash-hero-copy">
        <span className="dash-kicker">IELTS Academic Writing</span>
        <h1 id="dash-greeting">Chào <em>{user?.displayName}</em></h1>
        {current ? <div className="dash-resume">
          <span>{current.questionVersion.task} · Lưu nháp ngày <DateLabel date={current.draft.savedAt} /></span>
          <strong>{current.questionVersion.title}</strong>
        </div> : <p>Chọn một đề Task 1 hoặc Task 2 để bắt đầu buổi luyện viết.</p>}
        <div className="dash-actions">
          <Link className="button dash-primary" to={current ? "/write/" + encodeURIComponent(current.id) : "/practice"}>
            {current ? "Viết tiếp" : "Chọn đề luyện viết"} <ArrowRight size={17} aria-hidden="true" />
          </Link>
          <Link className="dash-secondary" to="/assessment">Kiểm tra trình độ <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
      </div>
      <img className="dash-notebook" src={notebook} alt="" width={1152} height={768} fetchPriority="high" />
    </section>

    {progress.value ? <Stats progress={progress.value} /> : <section className="card dash-panel" aria-label="Thống kê học tập">
      <LoadState {...progress} />
    </section>}

    <div className="dash-columns">
      <div className="dash-stack">
        <DashboardActivity essays={essays.value} reviews={reviews.value}>
          {essays.error && <div className="dash-source"><strong>Bài viết</strong><LoadState {...essays} /></div>}
          {reviews.error && <div className="dash-source"><strong>Phản hồi giảng viên</strong><LoadState {...reviews} /></div>}
          {(essays.loading || reviews.loading) && <p className="dash-muted" role="status">Đang tải hoạt động…</p>}
        </DashboardActivity>
        <section className="dash-panel dash-recommend" aria-labelledby="dash-recommendations">
          <div className="dash-panel-head">
            <h2 id="dash-recommendations">Đề luyện gợi ý</h2>
            <Link className="text-link" to="/practice">Kho đề <ArrowRight size={15} aria-hidden="true" /></Link>
          </div>
          {progress.value?.recommendations.length ? <div className="dash-topics">
            {progress.value.recommendations.map(item => <Link className="card dash-topic" key={item.code}
              to={item.next ? "/practice?" + new URLSearchParams({ question: item.next.questionId }) : "/history"}>
              <span className="dash-topic-label">{item.next?.task ? item.next.task + " · " : ""}Gợi ý từ bài đã chấm</span>
              <h3>{item.next?.title ?? "Xem lại các bài đã viết"}</h3>
              <p>{item.focus}</p>
              <blockquote>“{item.evidence}”</blockquote>
              <ArrowUpRight size={18} aria-hidden="true" />
            </Link>)}
          </div> : questions.value ? <SuggestedQuestions questions={questions.value.items} /> : <LoadState {...questions} />}
        </section>
      </div>

      <aside className="dash-stack">
        {progress.value && <Goal progress={progress.value} />}
        {progress.value && <Roadmap progress={progress.value} />}
        {course.value && <section className="card dash-panel dash-course">
          <div className="dash-panel-head"><h2>Bài tuần trong khóa</h2><BookOpen size={19} aria-hidden="true" /></div>
          <p>{course.value.title}</p>
          {course.value.total > 0 ? <>
            <p className="dash-course-count">Đã nộp <strong>{course.value.submitted}/{course.value.total}</strong> bài tuần</p>
            <progress aria-label="Bài tuần đã nộp" value={course.value.submitted} max={course.value.total} />
          </> : <p className="dash-muted">Khóa học chưa giao bài tuần.</p>}
          <Link className="text-link" to="/group">Xem khóa của tôi <ArrowRight size={15} aria-hidden="true" /></Link>
        </section>}
        {(course.error || course.loading) && <section className="card dash-panel">
          <h2>Bài tuần trong khóa</h2><LoadState {...course} />
        </section>}
      </aside>
    </div>
  </div>;
}

function Stats({ progress }: { progress: ProgressData }) {
  const entries = [
    { label: "Band mục tiêu", value: progress.targetBand.toFixed(1), Icon: Target, tone: "gold", to: "/progress" },
    { label: "Đề đã làm", value: number.format(progress.questionCount), Icon: PenLine, tone: "blue", to: "/history" },
    { label: "Phiên bản đã nộp", value: number.format(progress.versionCount), Icon: FileText, tone: "green", to: "/history" },
    { label: "Lượt chấm còn lại", value: number.format(progress.singleCredits + progress.courseCredits),
      detail: `${progress.singleCredits} lượt lẻ · ${progress.courseCredits} lượt khóa`, Icon: GraduationCap, tone: "blue", to: "/reviews" },
  ];
  return <section className="dash-stats" aria-label="Thống kê học tập">
    {entries.map(({ label, value, detail, Icon, tone, to }) =>
      <Link className="card dash-stat" key={label} to={to}>
        <span className="dash-icon" data-tone={tone}><Icon size={18} aria-hidden="true" /></span>
        <span>{label}</span>
        <strong>{value}</strong>
        {detail && <small>{detail}</small>}
        <ArrowUpRight className="dash-stat-arrow" size={16} aria-hidden="true" />
      </Link>)}
  </section>;
}

function Goal({ progress }: { progress: ProgressData }) {
  const latest = progress.examBands[0];
  const submitted = progress.assessmentEvaluations.some(hasBothSubmissions);
  return <section className="card dash-panel dash-goal" aria-labelledby="dash-goal">
    <div className="dash-panel-head"><h2 id="dash-goal">Tiến độ đến mục tiêu</h2><Target size={19} aria-hidden="true" /></div>
    {latest ? <>
      <div className="dash-bands">
        <Band label="Band Writing AI ước lượng" score={latest.estimatedBand} />
        <Band label="Band mục tiêu" score={progress.targetBand} goal />
      </div>
      <p className="dash-muted">{latest.purpose === "entry" ? "Kiểm tra đầu vào" : "Kiểm tra định kỳ"} · <DateLabel date={latest.startedAt} /></p>
    </> : <p className="dash-muted">
      {submitted ? "Phiên đã nộp chưa có band Writing AI cho cả hai Task." : "Làm phiên kiểm tra hai Task để có band Writing AI đầu tiên."}
    </p>}
    <Link className="text-link" to={latest || submitted ? "/progress" : "/assessment"}>
      {latest || submitted ? "Xem tiến độ" : "Mở kiểm tra trình độ"} <ArrowRight size={15} aria-hidden="true" />
    </Link>
  </section>;
}

function Band({ label, score, goal }: { label: string; score: number; goal?: boolean }) {
  return <div className="dash-band">
    <div><span>{label}</span><strong>{score.toFixed(1)}</strong></div>
    <div className="dash-band-track" aria-hidden="true">
      <span className={goal ? "dash-band-goal" : ""} style={{ width: score / 9 * 100 + "%" }} />
    </div>
  </div>;
}

function Roadmap({ progress }: { progress: ProgressData }) {
  const entrySubmitted = progress.assessmentEvaluations.some(exam =>
    exam.purpose === "entry" && hasBothSubmissions(exam));
  const periodicScored = progress.examBands.some(exam => exam.purpose === "periodic");
  const periodicSubmitted = progress.assessmentEvaluations.some(exam =>
    exam.purpose === "periodic" && hasBothSubmissions(exam));
  const steps = [
    { label: "Kiểm tra đầu vào", done: entrySubmitted, complete: "Đã nộp cả hai Task", next: "Làm Task 1 và Task 2", to: "/assessment" },
    { label: "Tự luyện", done: progress.practiceCount > 0, complete: "Đã có bài nộp", next: "Chọn đề và nộp bài luyện", to: "/practice" },
    { label: "Kiểm tra định kỳ", done: periodicScored, complete: "Đã có band Writing AI",
      next: periodicSubmitted ? "Đã nộp, chưa có band tổng hợp" : "Kiểm tra lại trên đề mới", to: periodicSubmitted ? "/progress" : "/assessment" },
  ];
  return <section className="card dash-panel" aria-labelledby="dash-roadmap">
    <div className="dash-panel-head"><h2 id="dash-roadmap">Lộ trình của bạn</h2></div>
    <ol className="dash-roadmap">
      {steps.map((step, index) => <li key={step.label}>
        <Link to={step.done ? "/progress" : step.to}>
          <span className="dash-step" data-done={step.done}>{step.done ? <Check size={16} aria-hidden="true" /> : index + 1}</span>
          <span><strong>{step.label}</strong><small>{step.done ? step.complete : step.next}</small></span>
          <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </li>)}
    </ol>
  </section>;
}

function SuggestedQuestions({ questions }: { questions: Question[] }) {
  const available = questions.filter(question => !question.premium);
  const first = available[0];
  const second = available.find(question => question.task !== first?.task) ?? available[1];
  if (!first) return <p className="dash-muted">Chưa có đề luyện công khai để gợi ý.</p>;
  const picks = second ? [first, second] : [first];
  return <div className="dash-topics">
    {picks.map(question => <Link className="card dash-topic" key={question.id}
      to={"/practice?" + new URLSearchParams({ question: question.questionId })}>
      <span className="dash-topic-label">{question.task} · {question.type}</span>
      <h3>{question.title}</h3>
      <p>{question.topic}</p>
      <ArrowUpRight size={18} aria-hidden="true" />
    </Link>)}
  </div>;
}
