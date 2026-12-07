import { ArrowRight, ArrowUpRight, ClipboardCheck, FileText, PenLine } from "lucide-react";
import { Link } from "react-router-dom";
import { DateLabel } from "../../shared/components/ui";
import type { Review } from "../courses/service";
import type { Attempt } from "../practice/api";

export type DashboardReview = Pick<Review, "id" | "status" | "task" | "essayVersion"> & {
  returnedAt: string | null;
};

type Activity = {
  id: string;
  title: string;
  task: string;
  date: string;
  detail: string;
  kind: "draft" | "submission" | "review";
  to: string;
};

const activityKinds = {
  draft: { label: "Đã lưu nháp", Icon: PenLine },
  submission: { label: "Đã nộp", Icon: FileText },
  review: { label: "Giảng viên đã trả bài", Icon: ClipboardCheck },
};

export function hasSavedDraft(attempt: Attempt) {
  return attempt.mode === "practice"
    && (attempt.draft?.revision ?? 0) > (attempt.versions[0]?.draftRevision ?? 0);
}

export function DashboardActivity({ essays, reviews, children }: {
  essays: Attempt[] | undefined;
  reviews: DashboardReview[] | undefined;
  children: React.ReactNode;
}) {
  const writingEvents = (essays ?? []).flatMap(essay => {
    const { title, task } = essay.questionVersion;
    const events: Activity[] = essay.versions.map(version => ({
      id: version.id, title, task, date: version.createdAt,
      detail: "V" + version.versionNo, kind: "submission",
      to: "/history?" + new URLSearchParams({ essay: essay.id, version: version.id }),
    }));
    if (hasSavedDraft(essay)) {
      events.push({
        id: essay.id, title, task, date: essay.draft.savedAt,
        kind: "draft", detail: "", to: "/write/" + encodeURIComponent(essay.id),
      });
    }
    return events;
  });
  const reviewEvents: Activity[] = (reviews ?? []).flatMap(review =>
    review.status === "returned" && review.returnedAt ? [{
      id: review.id, title: review.essayVersion.essay.questionVersion.title, task: review.task,
      date: review.returnedAt, detail: "V" + review.essayVersion.versionNo, kind: "review",
      to: "/reviews?" + new URLSearchParams({ review: review.id }),
    }] : []);
  const recent = writingEvents.concat(reviewEvents)
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date)).slice(0, 5);

  return <section className="card dash-panel" aria-labelledby="dash-activity">
    <div className="dash-panel-head">
      <h2 id="dash-activity">Hoạt động gần đây</h2>
      <Link className="text-link" to="/history">Xem lịch sử <ArrowRight size={15} aria-hidden="true" /></Link>
    </div>
    {children}
    {recent.length > 0 ? <ul className="dash-activity">
      {recent.map(event => {
        const { Icon, label } = activityKinds[event.kind];
        return <li key={event.kind + ":" + event.id}>
          <Link className="dash-activity-link" to={event.to}>
            <span className="dash-icon" data-tone={event.kind}><Icon size={18} aria-hidden="true" /></span>
            <span className="dash-activity-copy">
              <strong>{event.title}</strong>
              <span>{event.task} · {label}{event.detail && " · " + event.detail}</span>
            </span>
            <time dateTime={event.date}><DateLabel date={event.date} /></time>
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </li>;
      })}
    </ul> : essays && reviews && <div className="dash-empty">
      <FileText size={24} aria-hidden="true" />
      <p>Bản nháp, bài nộp và phản hồi của giảng viên sẽ xuất hiện ở đây.</p>
    </div>}
  </section>;
}
