import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, BookOpen, ChartColumn, ChevronLeft, ChevronRight } from "lucide-react";
import { getCurrentCourseProgress } from "../../shared/api/groups";
import { skillsForTask } from "../../shared/domain/writingSkills";
import { LoadState, useResource, type ProgressData } from "../practice/api";
import "./progress.css";

type Point = ProgressData["points"][number];
const pageSize = 5;
const dateLabel = new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit" });
const fullDate = new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium" });

function BandPlot({ points, criterion, index, goal }: {
  points: Point[]; criterion: string; index: number; goal: number;
}) {
  const [olderPages, setOlderPages] = useState(0);
  const ordered = points.filter(point => Number.isFinite(point.scores[index])
    && point.scores[index] >= 0 && point.scores[index] <= 9)
    .sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));
  if (!ordered.length) return <div className="progress-empty">
    <ChartColumn aria-hidden="true" size={28} />
    <strong>Chưa có điểm {criterion} cho lựa chọn này</strong>
    <span>Bạn có thể đổi bộ lọc để xem các bài đã chấm.</span>
  </div>;
  const page = Math.min(olderPages, Math.ceil(ordered.length / pageSize) - 1);
  const end = ordered.length - page * pageSize;
  const start = Math.max(0, end - pageSize);
  const visible = ordered.slice(start, end);
  return <>
    <div className="band-toolbar">
      <div className="band-legend">
        <span><i className="band-swatch" />Điểm {criterion} · {ordered[0].source}</span>
        <span><i className="goal-swatch" />Mục tiêu cá nhân {goal.toFixed(1)}</span>
      </div>
      {ordered.length > pageSize && <div className="band-pages">
        <button type="button" aria-label="Xem các bài cũ hơn" disabled={start === 0} onClick={() => setOlderPages(page + 1)}><ChevronLeft size={18} aria-hidden="true" /></button>
        <span aria-live="polite">Bài {start + 1}–{end} / {ordered.length}</span>
        <button type="button" aria-label="Xem các bài mới hơn" disabled={page === 0} onClick={() => setOlderPages(page - 1)}><ChevronRight size={18} aria-hidden="true" /></button>
      </div>}
    </div>
    <div className="band-plot" role="group" aria-label={`Điểm ${criterion}, thang band từ 0 đến 9`}>
      {[0, 3, 6, 9].map(tick => <div key={tick} className="band-gridline" style={{ bottom: tick / 9 * 100 + "%" }} aria-hidden="true"><span>{tick}</span></div>)}
      <div className="band-target" style={{ bottom: goal / 9 * 100 + "%" }} aria-hidden="true" />
      <div className="band-columns">
        {visible.map(point => {
          const band = point.scores[index];
          const date = new Date(point.createdAt);
          return <div key={point.versionId} className="band-column" role="img"
            aria-label={`${point.title}, V${point.versionNo}, ${fullDate.format(date)}, ${point.source}, ${criterion} ${band.toFixed(1)}`}>
            <span className="band-fill" style={{ height: band / 9 * 100 + "%" }}><b>{band.toFixed(1)}</b></span>
            <span className="band-date">{dateLabel.format(date)}</span>
          </div>;
        })}
      </div>
    </div>
  </>;
}

export function ResultsCard({ points, task, goal, children }: {
  points: Point[]; task: string; goal: number; children: ReactNode;
}) {
  const [index, setIndex] = useState(0);
  const skills = skillsForTask(task);
  return <section className="card">
    <h2 className="progress-heading">Kết quả học tập</h2>
    <div className="progress-filters">{children}
      <label>Tiêu chí<select aria-label="Tiêu chí" value={index} onChange={event => setIndex(Number(event.target.value))}>
        {skills.map(([code, name], i) => <option key={code} value={i}>{code} · {name}</option>)}
      </select></label>
    </div>
    <BandPlot key={[task, points[0]?.mode, points[0]?.source, index].join("/")} points={points} criterion={skills[index][0]} index={index} goal={goal} />
  </section>;
}

export function WeeklyProgressCard() {
  const { value, error, reload } = useResource("weekly", getCurrentCourseProgress);
  const percent = value?.total ? Math.round(value.submitted / value.total * 100) : 0;
  return <section className="card weekly-progress">
    <h2 className="progress-heading">Tiến độ học tập</h2>
    {value === undefined ? <LoadState error={error} reload={reload}/> : <>
      {value && value.total > 0 ? <>
        <p className="weekly-course">{value.title}</p>
        <div className="weekly-summary">
          <div className="weekly-figure">
            <svg viewBox="0 0 200 200" aria-hidden="true">
              <circle className="weekly-total" cx="100" cy="100" r="88" />
              <circle className="weekly-track" cx="100" cy="100" r="70" />
              {value.submitted > 0 && <circle className="weekly-done" cx="100" cy="100" r="70"
                pathLength="100" strokeDasharray={`${value.submitted / value.total * 100} 100`} transform="rotate(-90 100 100)" />}
            </svg>
            <strong>{percent}%</strong>
          </div>
          <p className="weekly-count">Đã nộp <strong>{value.submitted}/{value.total}</strong> bài tuần</p>
        </div>
      </> : <div className="progress-empty">
        <BookOpen aria-hidden="true" size={28} />
        <strong>{value ? "Khóa học chưa giao bài tuần" : "Bạn chưa ghi danh khóa học"}</strong>
      </div>}
      <Link className="text-link weekly-link" to={value ? "/group" : "/courses"}>
        {value ? "Xem khóa của tôi" : "Khám phá khóa luyện"} <ArrowUpRight size={15} aria-hidden="true"/>
      </Link>
    </>}
  </section>;
}
