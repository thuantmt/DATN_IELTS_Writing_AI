import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  ArrowUpRight,
  LockKeyhole,
  SlidersHorizontal,
  Clock3,
  BookOpen,
} from "lucide-react";
import { useStore } from "../../shared/api/demoStore";
import { Badge, Heading, Empty } from "../../shared/components/ui";
import { activeCourse } from "../../shared/domain/rules";
export default function Practice() {
  const { state } = useStore();
  const [task, setTask] = useState("Tất cả");
  const [search, setSearch] = useState("");
  const [topic, setTopic] = useState("Tất cả chủ đề");
  const list = state.questions.filter(
    (q) =>
      q.status === "published" &&
      (task === "Tất cả" || q.task === task) &&
      (topic === "Tất cả chủ đề" || q.topic === topic) &&
      `${q.title} ${q.type}`.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <>
      <Heading
        eyebrow="THƯ VIỆN ĐỀ"
        title="Một chủ đề mới. Một góc nhìn mới."
        description="Chọn đề phù hợp, mở trang viết và bắt đầu bằng ý tưởng của bạn."
      />
      <div className="practice-banner">
        <BookOpen />
        <div>
          <strong>IELTS Academic Writing</strong>
          <p>Đề tự biên soạn cho bản demo · Task 1 và Task 2</p>
        </div>
        <Badge>Kho đề luyện tập</Badge>
      </div>
      <div className="toolbar">
        <div className="tabs">
          {["Tất cả", "Task 1", "Task 2"].map((t) => (
            <button
              className={task === t ? "selected" : ""}
              key={t}
              onClick={() => setTask(t)}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="search-field">
          <Search size={17} />
          <input
            aria-label="Tìm đề luyện"
            placeholder="Tìm theo tên, dạng bài…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <label className="select-wrap">
          <SlidersHorizontal size={16} />
          <select
            aria-label="Lọc chủ đề"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          >
            {[
              "Tất cả chủ đề",
              ...new Set(state.questions.map((q) => q.topic)),
            ].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
      </div>
      <p className="small muted">{list.length} đề phù hợp</p>
      <div className="question-grid">
        {list.map((q, i) => {
          const locked = q.premium && !activeCourse(state);
          return (
            <article className="card question-card" key={q.id}>
              <div className={"question-cover cover-" + (i % 4)}>
                <span className="question-number">0{i + 1}</span>
                {q.task === "Task 1" ? (
                  <span className="mini-bars">
                    <i />
                    <i />
                    <i />
                    <i />
                  </span>
                ) : (
                  <span className="question-letter">
                    Aa<span>writing practice</span>
                  </span>
                )}
                <Badge tone={q.premium ? "gold" : "white"}>
                  {q.premium ? "Trong khóa" : "Miễn phí"}
                </Badge>
              </div>
              <div className="question-body">
                <div className="inline">
                  <Badge tone="neutral">{q.task}</Badge>
                  <span className="small muted">{q.type}</span>
                </div>
                <h3>{q.title}</h3>
                <p>{q.prompt}</p>
                <div className="question-footer">
                  <span>
                    <Clock3 size={14} />
                    {q.task === "Task 1" ? "20" : "40"} phút
                  </span>
                  <Link
                    to={locked ? "/courses" : `/write/${q.id}`}
                    className="text-link"
                  >
                    {locked ? (
                      <>
                        <LockKeyhole size={14} />
                        Mở trong khóa
                      </>
                    ) : (
                      <>
                        Luyện ngay <ArrowUpRight size={17} />
                      </>
                    )}
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      {!list.length && (
        <Empty
          title="Chưa có đề phù hợp"
          description="Thử từ khóa khác hoặc chọn tất cả chủ đề."
        />
      )}
    </>
  );
}
