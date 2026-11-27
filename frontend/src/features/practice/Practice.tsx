import { useCallback, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  Search,
  ArrowUpRight,
  LockKeyhole,
  SlidersHorizontal,
  Clock3,
  BookOpen,
} from "lucide-react";
import { api } from "../../shared/api/client";
import { useSession } from "../../shared/api/session";
import { skillsForTask } from "../../shared/domain/writingSkills";
import { allPages, errorMessage, LoadState, useResource, type Question, type QuestionDetail } from "./api";
import { Badge, Heading, Empty, Modal } from "../../shared/components/ui";
const loadDetail = (id:string) => api<QuestionDetail>("/questions/"+encodeURIComponent(id));
export default function Practice() {
  const { user } = useSession();
  const [params, setParams] = useSearchParams();
  const selected = params.get("question");
  const [skill,setSkill] = useState("");
  const loadQuestions = useCallback(() => allPages<Question>(skill ? "/questions?skill="+encodeURIComponent(skill) : "/questions"),[skill]);
  const {value:questions, ...loading} = useResource((user?.id || "guest")+":"+skill, loadQuestions);
  const [task, setTask] = useState("Tất cả");
  const [search, setSearch] = useState("");
  const [topic, setTopic] = useState("Tất cả chủ đề");
  if (!questions) return <LoadState {...loading}/>;
  const list = questions.filter(
    (q) =>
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
          <p>Đề luyện viết tự biên soạn · Task 1 và Task 2</p>
        </div>
        <Badge>Kho đề luyện tập</Badge>
      </div>
      <div className="toolbar">
        <div className="tabs">
          {["Tất cả", "Task 1", "Task 2"].map((t) => (
            <button
              className={task === t ? "selected" : ""}
              key={t}
              onClick={() => {
                setTask(t);
                if (!skillsForTask(t).some(([code]) => code === skill)) setSkill("");
              }}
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
          <select aria-label="Lọc kỹ năng" value={skill} onChange={e=>setSkill(e.target.value)}>
            <option value="">Tất cả kỹ năng</option>
            {skillsForTask(task).map(([code,name])=><option value={code} key={code}>{code} · {name}</option>)}
          </select>
        </label>
        <label className="select-wrap">
          <SlidersHorizontal size={16} />
          <select
            aria-label="Lọc chủ đề"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          >
            {[
              "Tất cả chủ đề",
              ...new Set([...(topic === "Tất cả chủ đề" ? [] : [topic]), ...questions.map((q) => q.topic)]),
            ].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
      </div>
      <p className="small muted">{list.length} đề phù hợp</p>
      <div className="question-grid">
        {list.map((q, i) => {
          const locked = !q.accessible;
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
                <p>{q.topic}</p>
                <div className="question-footer">
                  <span>
                    <Clock3 size={14} />
                    {q.task === "Task 1" ? "20" : "40"} phút
                  </span>
                  <Link
                    to={locked ? (user ? "/courses" : "/login") : `/practice?question=${q.questionId}`}
                    className="text-link"
                  >
                    {locked ? (
                      <>
                        <LockKeyhole size={14} />
                        Mở trong khóa
                      </>
                    ) : (
                      <>
                        Xem đề <ArrowUpRight size={17} />
                      </>
                    )}
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      {selected && <QuestionPreview id={selected} onClose={()=>setParams({})}/>}
      {!list.length && (
        <Empty
          title="Chưa có đề phù hợp"
          description="Thử từ khóa khác hoặc chọn tất cả chủ đề."
        />
      )}
    </>
  );
}


function QuestionPreview({id,onClose}:{id:string;onClose:()=>void}) {
  const {value:q,...loading}=useResource(id,loadDetail);
  const {user}=useSession();
  const navigate=useNavigate();
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  async function start() {
    if (!q || busy) return;
    setBusy(true); setError("");
    try {
      const attempt=await api<{id:string}>("/essays",{method:"POST",body:{questionVersionId:q.id,mode:"practice"}});
      navigate("/write/"+attempt.id);
    } catch(e){setError(errorMessage(e));setBusy(false);}
  }
  return <Modal title={q?.title || "Đề luyện viết"} onClose={onClose}>
    {!q?<LoadState {...loading}/>:<>
      <Badge tone="neutral">{q.task} · {q.type}</Badge><p>{q.prompt}</p>
      {q.skills.length>0 && <p className="small muted">Kỹ năng luyện tập · {q.skills.join(", ")}</p>}
      {q.imageUrl && <img alt={"Biểu đồ cho "+q.title} src={q.imageUrl} style={{maxWidth:"100%"}}/>}
      <p className="small muted">{q.source}</p>
      {user?.role==="learner" && <button className="button" onClick={start} disabled={busy}>{busy?"Đang mở…":"Bắt đầu viết"}</button>}
      {!user && <Link className="button" to={"/login?next="+encodeURIComponent("/practice?question="+id)}>Đăng nhập để viết</Link>}
      {error && <p role="alert">{error}</p>}
    </>}
  </Modal>;
}
