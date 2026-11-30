import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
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
import { SampleAnswer } from "./SampleAnswer";
import { sampleAnswers } from "./sampleAnswers";
const loadDetail = (id:string) => api<QuestionDetail>("/questions/"+encodeURIComponent(id));
export default function Practice() {
  const { user } = useSession();
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const selected = params.get("question");
  const skill = params.get("skill") || "";
  const task = params.get("task") || "Tất cả";
  const search = params.get("search") || "";
  const topic = params.get("topic") || "Tất cả chủ đề";
  function updateFilters(changes: Record<string,string>) {
    const next = new URLSearchParams(params);
    for (const [key,value] of Object.entries(changes)) {
      if (value) next.set(key,value); else next.delete(key);
    }
    setParams(next,{replace:true});
  }
  const fromList = location.state?.catalogPreview === true;
  useEffect(() => {
    if (!selected || fromList) return;
    // Give a shared preview the same Back destination as one opened from a card.
    const list = new URLSearchParams(location.search);
    list.delete("question");
    async function openSharedPreview() {
      await navigate({pathname:"/practice",search:list.toString()}, {replace:true});
      await navigate({pathname:"/practice",search:location.search}, {state:{catalogPreview:true}});
    }
    void openSharedPreview();
  }, [selected, fromList, navigate, location.search]);
  const loadQuestions = useCallback(() => allPages<Question>(skill ? "/questions?skill="+encodeURIComponent(skill) : "/questions"),[skill]);
  const {value:questions, ...loading} = useResource((user?.id || "guest")+":"+skill, loadQuestions);
  const scrollKey = "writepath:catalog-scroll:" + location.key;
  useLayoutEffect(() => {
    if (!questions || selected) return;
    const y = sessionStorage.getItem(scrollKey);
    if (y === null) return;
    // Restore after the dialog releases focus and the filtered cards are laid out.
    const frame=requestAnimationFrame(()=>window.scrollTo(0,Number(y)));
    return ()=>cancelAnimationFrame(frame);
  },[questions,selected,scrollKey]);
  if (!questions) return <LoadState {...loading}/>;
  const list = questions.filter(
    (q) =>
      (task === "Tất cả" || q.task === task) &&
      (topic === "Tất cả chủ đề" || q.topic === topic) &&
      `${q.title} ${q.type}`.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <>
      <Heading title="Kho đề luyện viết" description="IELTS Academic Writing · Chọn dạng bài, kỹ năng hoặc chủ đề để luyện tập."/>
      <div className="toolbar">
        <div className="tabs">
          {["Tất cả", "Task 1", "Task 2"].map((t) => (
            <button
              className={task === t ? "selected" : ""}
              aria-pressed={task === t}
              key={t}
              onClick={() => {
                updateFilters({task:t==="Tất cả"?"":t,skill:skillsForTask(t).some(([code])=>code===skill)?skill:""});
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
            onChange={(e) => updateFilters({search:e.target.value})}
          />
        </div>
        <label className="select-wrap">
          <select aria-label="Lọc kỹ năng" value={skill} onChange={e=>updateFilters({skill:e.target.value})}>
            <option value="">Tất cả kỹ năng</option>
            {skillsForTask(task).map(([code,name])=><option value={code} key={code}>{code} · {name}</option>)}
          </select>
        </label>
        <label className="select-wrap">
          <SlidersHorizontal size={16} />
          <select
            aria-label="Lọc chủ đề"
            value={topic}
            onChange={(e) => updateFilters({topic:e.target.value==="Tất cả chủ đề"?"":e.target.value})}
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
      <p className="small muted" role="status">{list.length} đề phù hợp</p>
      <div className="question-grid">
        {list.map((q) => {
          const locked = !q.accessible;
          return (
            <article className="card question-card" key={q.id}>
              <div className="question-body">
                <div className="library-card-head">
                  <span className="library-task"><BookOpen size={16}/>{q.task}</span>
                  <Badge tone={q.premium ? "gold" : "neutral"}>{q.premium ? "Trong khóa" : "Miễn phí"}</Badge>
                </div>
                <span className="small muted">{q.type}</span>
                <h3>{q.title}</h3>
                <p>{q.topic}{sampleAnswers[q.id] && <strong className="sample-label"> · Có bài mẫu</strong>}</p>
                <div className="question-footer">
                  <span>
                    <Clock3 size={14} />
                    {q.task === "Task 1" ? "20" : "40"} phút
                  </span>
                  <Link
                    to={locked ? (user ? "/courses" : "/login") : {pathname:"/practice", search:new URLSearchParams([...params,["question",q.questionId]]).toString()}}
                    state={locked ? undefined : {catalogPreview:true}}
                    onClick={()=>sessionStorage.setItem(scrollKey,String(window.scrollY))}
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
      {selected && fromList && <QuestionPreview key={selected} id={selected} onClose={()=>navigate(-1)}/>}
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
  const {search}=useLocation();
  const [busy,setBusy]=useState(false);
  const starting=useRef(false);
  const mounted=useRef(true);
  useEffect(()=>{mounted.current=true;return ()=>{mounted.current=false;};},[]);
  const [error,setError]=useState("");
  async function start() {
    if (!q || starting.current) return;
    starting.current=true;
    setBusy(true); setError("");
    try {
      const attempt=await api<{id:string}>("/essays",{method:"POST",body:{questionVersionId:q.id,mode:"practice"}});
      if(mounted.current) {
        const filters=new URLSearchParams(search);
        filters.delete("question");
        const catalogPath="/practice"+(filters.size?"?"+filters:"");
        navigate("/write/"+attempt.id,{replace:true,state:{catalogPath}});
      }
    } catch(e){starting.current=false;if(mounted.current){setError(errorMessage(e));setBusy(false);}}
  }
  return <Modal title={q?.title || "Đề luyện viết"} onClose={onClose}>
    {!q?<LoadState {...loading}/>:<>
      <Badge tone="neutral">{q.task} · {q.type}</Badge><p>{q.prompt}</p>
      {q.skills.length>0 && <p className="small muted">Kỹ năng luyện tập · {q.skills.join(", ")}</p>}
      {q.imageUrl && <img alt={"Biểu đồ cho "+q.title} src={q.imageUrl} style={{maxWidth:"100%"}}/>}
      <p className="small muted">{q.source}</p>
      <SampleAnswer key={q.id} versionId={q.id}/>
      {user?.role==="learner" && <button className="button" onClick={start} disabled={busy}>{busy?"Đang mở…":"Bắt đầu viết"}</button>}
      {!user && <Link className="button" to={"/login?next="+encodeURIComponent("/practice?question="+id)}>Đăng nhập để viết</Link>}
      {error && <p role="alert">{error}</p>}
    </>}
  </Modal>;
}
