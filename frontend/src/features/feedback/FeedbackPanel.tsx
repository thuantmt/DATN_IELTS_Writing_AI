import { useEffect, useRef, useState } from "react";
import { LockKeyhole, Send, Sparkles } from "lucide-react";
import { api } from "../../shared/api/client";
import { GradingWordCount, type GradingLength } from "../../shared/components/GradingWordCount";
import { Modal } from "../../shared/components/ui";
import { locateEvidence, SubmittedEssay, type Evidence, type EvidenceAnchor } from "./EvidencePassage";
import type { Passage } from "../practice/passage";

type ChatRange=Pick<Passage,"start"|"end"> & {contextKey:string};
export type ChatPassage={quote:string;contextKey:string;range:ChatRange|null};
type Job={id:string;conversationId:string|null;essayVersionId:string|null;stage:string;status:string;question:string|null;selectedText:string|null;
  selectedRange:ChatRange|null;
  answer:string|null;partialAnswer:string|null;attempts:number;errorCode:string|null;model:string;rubricVersion:string;promptVersion:string;
  scoring:{criteria:(Evidence&{criterion:string;score:number;reason:string})[]}|null;
  explanation:{summary:string;priorities:(Evidence&{code:string;suggestion:string})[]}|null};
type Chat={id:string|null;jobs:Job[]};
type Props={essayId:string;revision:number;locked:boolean;askRequest?:number;selection?:Passage;dirty?:boolean;essayVersionId?:string;
  onTrack?:(passage:ChatPassage)=>void; onReturn?:(passage:ChatPassage)=>void};
const chatPassage=(job:Job,contextKey:string):ChatPassage|null=>job.selectedText
  ? {quote:job.selectedText,contextKey,range:job.selectedRange??null} : null;
const pending=(j:Job)=>["queued","processing"].includes(j.status);
const message=(e:unknown)=>e instanceof Error?e.message:"Không nhận được phản hồi.";
const outputErrors:Record<string,string>={
  INVALID_OUTPUT:"Phản hồi AI chưa đạt yêu cầu về cấu trúc hoặc dẫn chứng.",
  AI_OUTPUT_STRUCTURE:"Cấu trúc phản hồi AI không hợp lệ.",
  AI_OUTPUT_JSON:"Không đọc được phản hồi AI ở định dạng JSON.",
  AI_OUTPUT_TRUNCATED:"Phản hồi AI đã bị cắt do đạt giới hạn đầu ra.",
  AI_OUTPUT_CRITERIA:"AI chưa trả về đúng bốn tiêu chí của Task này.",
  AI_OUTPUT_SCORE:"Điểm AI phải là số từ 0 đến 9 theo bước 0,5.",
  AI_OUTPUT_EVIDENCE:"AI chưa trích dẫn được một đoạn nguyên văn hợp lệ từ bài viết.",
  AI_OUTPUT_ISSUE_CODE:"AI trả về mã lỗi ngoài danh mục cho phép.",
};
const failure=(j:Job)=>outputErrors[j.errorCode??""]??"Dịch vụ AI tạm thời chưa trả được kết quả.";

function useEvents(id:string|undefined,receive:(j:Job)=>void,fail:(m:string)=>void){
  const callbacks=useRef({receive,fail});callbacks.current={receive,fail};
  useEffect(()=>{
    if(!id)return;
    let cancelled=false,timer:ReturnType<typeof setTimeout>|undefined;
    const s=new EventSource("/api/v1/ai/jobs/"+id+"/events");
    const apply=(j:Job)=>{if(!cancelled&&j.id===id){callbacks.current.receive(j);if(!pending(j))s.close();}};
    for(const k of ["progress","delta","stage_completed","completed","failed"])s.addEventListener(k,(e:MessageEvent)=>{try{apply(JSON.parse(e.data));}catch{callbacks.current.fail("Sự kiện AI không hợp lệ.");}});
    async function recover(){
      try{const j=await api<Job>("/ai/jobs/"+id);if(cancelled)return;apply(j);if(pending(j))timer=setTimeout(recover,1500);}
      catch(e){if(!cancelled)callbacks.current.fail(message(e));}
    }
    s.onerror=()=>{s.close();void recover();};
    return ()=>{cancelled=true;clearTimeout(timer);s.close();};
  },[id]);
}
export function FeedbackPanel(props:Props){
  if(props.locked)return <aside className="card chat-panel"><div className="chat-locked"><LockKeyhole size={30}/><h3>Tập trung vào khả năng của bạn</h3><p>Trợ giúp AI mở sau khi nộp toàn bộ phiên kiểm tra.</p></div></aside>;
  const current=props.essayVersionId?"v:"+props.essayVersionId:"d:"+props.revision;
  return <Picker key={props.essayId+(props.essayVersionId??"draft")} {...props} current={current}/>;
}
function Picker(props:Props&{current:string}){
  const [pinned,setPinned]=useState<string|null>(null),[points,setPoints]=useState<{contextKey:string;createdAt:string}[]>([]),[error,setError]=useState(""),[reload,setReload]=useState(0);
  const point=pinned??props.current;
  useEffect(()=>setPinned(null),[props.askRequest]);
  useEffect(()=>{let live=true;api<typeof points>("/essays/"+props.essayId+"/conversations").then(v=>{if(live){setPoints(v);setError("");}}).catch(e=>{if(live)setError(message(e));});return ()=>{live=false;};},[props.essayId,props.current,reload]);
  return <aside className="card chat-panel"><div className="chat-heading"><span className="small-icon"><Sparkles/></span><div><h3>Trợ lý viết của bạn</h3><span className="small muted">Góp ý theo bản viết</span></div></div>
    <label className="field chat-context">Ngữ cảnh hội thoại<select value={point} onChange={e=>setPinned(e.target.value===props.current?null:e.target.value)}><option value={props.current}>{props.essayVersionId?"Bản nộp đang xem":"Bản nháp đã lưu · "+props.revision}</option>
      {point!==props.current&&!points.some(p=>p.contextKey===point)&&<option value={point}>Bản nháp {point.slice(2)}</option>}
      {points.filter(p=>p.contextKey!==props.current).map(p=><option key={p.contextKey} value={p.contextKey}>{p.contextKey.startsWith("d:")?"Bản nháp "+p.contextKey.slice(2):"Bản nộp"} · {new Date(p.createdAt).toLocaleString("vi-VN")}</option>)}</select></label>
    {error&&<p role="alert">{error} <button className="text-link" onClick={()=>setReload(n=>n+1)}>Tải lại hội thoại</button></p>}
    <Messages key={point} {...props} point={point} pin={()=>setPinned(point)} historical={point!==props.current}/></aside>;
}
function Messages({essayId,point,historical,dirty,selection,onTrack,onReturn,pin}:Props&{point:string;historical:boolean;pin:()=>void}){
  const [chat,setChat]=useState<Chat>({id:null,jobs:[]});
  const [loading,setLoading]=useState(true),[loadError,setLoadError]=useState("");
  const [busy,setBusy]=useState(false),[input,setInput]=useState(""),[error,setError]=useState(""),[reload,setReload]=useState(0);
  const replay=useRef({fingerprint:"",key:""}),alive=useRef(true);
  const track=useRef(onTrack);track.current=onTrack;
  const payload=point.startsWith("v:")?{essayId,essayVersionId:point.slice(2)}:{essayId,draftRevision:Number(point.slice(2))};
  useEffect(()=>{
    let live=true;alive.current=true;setLoading(true);setLoadError("");
    const q=new URLSearchParams({essayId,[point.startsWith("v:")?"essayVersionId":"draftRevision"]:point.slice(2)});
    api<Chat>("/conversations?"+q)
      .then(c=>{if(live){setChat(c);setError("");}})
      .catch(e=>{if(live)setLoadError(message(e));})
      .finally(()=>{if(live)setLoading(false);});
    return ()=>{live=false;alive.current=false;};
  },[essayId,point,reload]);
  useEffect(()=>{
    for (const job of chat.jobs) {
      const passage=chatPassage(job,point);
      if (passage?.range) track.current?.(passage);
    }
  },[chat.jobs,point]);
  const active=chat.jobs.find(pending),disabled=!!(active||dirty||historical||busy||loading||loadError);
  const feedbackError=loadError || error;
  useEvents(loading || loadError ? undefined : active?.id,j=>setChat(c=>c.id===j.conversationId?{...c,jobs:c.jobs.map(v=>v.id===j.id?j:v)}:c),setError);
  async function send(text:string){
    if(disabled||!text.trim())return;setError("");setBusy(true);
    const range=selection ? {start:selection.start,end:selection.end} : undefined;
    const body={text,selectedText:selection?.text??"",selectedRange:range,draftRevision:"draftRevision" in payload?payload.draftRevision:undefined};
    const fingerprint=JSON.stringify([point,body]);
    if(replay.current.fingerprint!==fingerprint)replay.current={fingerprint,key:crypto.randomUUID()};
    const requestKey=replay.current.key;
    pin();
    if (selection && range) onTrack?.({quote:selection.text,contextKey:point,range:{...range,contextKey:point}});
    try{
      const c=chat.id?chat:await api<Chat>("/conversations",{method:"POST",body:payload});
      const {jobId}=await api<{jobId:string}>("/conversations/"+c.id+"/messages",{method:"POST",body,headers:{"Idempotency-Key":requestKey}});
      const job=await api<Job>("/ai/jobs/"+jobId);if(!alive.current)return;
      setChat({id:c.id,jobs:[...c.jobs.filter(j=>j.id!==job.id),job]});setInput("");replay.current={fingerprint:"",key:""};
    }catch(e){if(alive.current)setError(message(e));}finally{if(alive.current)setBusy(false);}
  }
  async function retry(j:Job){setBusy(true);try{await api("/ai/jobs/"+j.id+"/retry",{method:"POST",body:{failedStage:j.stage}});if(alive.current)setReload(n=>n+1);}catch(e){if(alive.current)setError(message(e));}finally{if(alive.current)setBusy(false);}}
  return <><div className="chat-messages" aria-live="polite" onPointerDown={()=>{if(chat.jobs.length)pin();}}>
    {loading && <p role="status">Đang tải hội thoại…</p>}
    {!loading&&!loadError&&!busy&&!chat.jobs.length&&<div className="welcome-message"><Sparkles/><h3>Cùng làm rõ ý tưởng nhé.</h3><p>Chọn một đoạn để nhận góp ý hoặc đặt câu hỏi về cách phát triển luận điểm.</p></div>}
    {chat.jobs.map(j=>{const passage=chatPassage(j,point);return <div key={j.id}><div className="chat-bubble user">{j.selectedText&&<blockquote>{j.selectedText}</blockquote>}{j.question}</div>
      {(j.answer||j.partialAnswer)&&<div className="chat-bubble assistant">{j.answer||j.partialAnswer}</div>}{pending(j)&&!j.partialAnswer&&<p>Đang chuẩn bị phản hồi…</p>}
      {onReturn&&passage&&<button className="text-link passage-return" onClick={()=>onReturn(passage)}>Quay lại đoạn này</button>}
      {j.status==="failed"&&<p role="alert">{failure(j)} {!historical&&j.attempts<6&&<button className="text-link" disabled={disabled} onClick={()=>void retry(j)}>Thử lại</button>}</p>}</div>;})}</div>
    {feedbackError&&<p role="alert">{feedbackError} <button className="text-link" disabled={loading||busy} onClick={()=>setReload(n=>n+1)}>Tải lại</button></p>}
    {!historical&&<><div className="chat-suggestions"><button disabled={disabled||!selection} onClick={()=>void send("Góp ý cách diễn đạt trong đoạn đã chọn.")}>Góp ý đoạn đã chọn</button></div>
      <form className="chat-input" onSubmit={e=>{e.preventDefault();void send(input);}}><input aria-label="Câu hỏi cho AI" placeholder="Bạn muốn cải thiện điều gì?" maxLength={3000} value={input} onChange={e=>setInput(e.target.value)}/><button disabled={disabled||!input.trim()} aria-label="Gửi câu hỏi"><Send size={17}/></button></form></>}
    <p className="chat-disclaimer">{historical?"Đang xem hội thoại cũ. Chọn bản nháp mới nhất để hỏi tiếp.":dirty?"Đang chờ lưu bản nháp trước khi gửi câu hỏi.":"Góp ý AI không dùng lượt giảng viên."}</p></>;
}
type EvaluationProps = {
  version: {id:string;versionNo:number;text?:string};
  onEvidence?: (anchor:EvidenceAnchor)=>void;
};
export function EvaluationPanel(props:EvaluationProps){return <Scores key={props.version.id} {...props}/>;}
function Scores({version:{id:version,versionNo,text:submittedText},onEvidence}:EvaluationProps){
  const [job,setJob]=useState<Job|null>(null);
  const [loading,setLoading]=useState(true),[loadError,setLoadError]=useState("");
  const [busy,setBusy]=useState(false),[error,setError]=useState(""),[reload,setReload]=useState(0);
  const alive=useRef(true);
  const [length,setLength]=useState<GradingLength|null>(null);
  const [snapshot,setSnapshot]=useState<string>();
  const [highlight,setHighlight]=useState<EvidenceAnchor>();
  const text=submittedText??snapshot;
  const hasEvidence=!!(job?.scoring || job?.explanation);
  const canRequest=length!==null && length.wordCount>=length.minimumGradingWords;
  const disabled=!!(busy||loading||loadError);
  const feedbackError=loadError || error;
  useEffect(()=>{
    let live=true;
    alive.current=true;
    setLoading(true);
    setLoadError("");
    api<{job:Job|null;length:GradingLength}>("/ai/evaluations?essayVersionId="+encodeURIComponent(version)+"&includeLength=true")
      .then(result=>{if(live){setJob(result.job?.essayVersionId===version?result.job:null);setLength(result.length);setError("");}})
      .catch(e=>{if(live)setLoadError(message(e));})
      .finally(()=>{if(live)setLoading(false);});
    return ()=>{live=false;alive.current=false;};
  },[version,reload]);
  useEffect(()=>{
    if (!hasEvidence || text!==undefined) return;
    let live=true;
    api<{id:string;text:string}>("/essay-versions/"+encodeURIComponent(version)).then(v=>{
      if(live && v.id===version)setSnapshot(v.text);
    }).catch(()=>{});
    return ()=>{live=false;};
  },[hasEvidence,text,version]);
  useEvents(!loading && !loadError && job && pending(job) ? job.id : undefined,j=>{if(j.essayVersionId===version)setJob(j);},setError);
  async function start(){if(disabled || (!job && !canRequest))return;setBusy(true);setError("");try{
    const {jobId}=job?await api<{jobId:string}>("/ai/jobs/"+job.id+"/retry",{method:"POST",body:{failedStage:job.stage}}):await api<{jobId:string}>("/ai/evaluations",{method:"POST",body:{essayVersionId:version}});
    const next=await api<Job>("/ai/jobs/"+jobId);if(alive.current && next.essayVersionId===version)setJob(next);
  }catch(e){if(alive.current)setError(message(e));}finally{if(alive.current)setBusy(false);}}
  function quote(row:Evidence){
    if(typeof row.evidence!=="string" || !row.evidence.trim())return null;
    const anchor=locateEvidence(row,version,text);
    return <blockquote>{anchor ? <button className="evidence-quote" type="button"
      title={"Xem đoạn trích trong V"+versionNo} onClick={()=>{
        if(onEvidence)onEvidence({...anchor});
        else setHighlight({...anchor});
      }}>{row.evidence}</button> : row.evidence}</blockquote>;
  }
  return <section className="card"><h3>Band AI ước lượng</h3>
    {feedbackError&&<p role="alert">{feedbackError} <button className="text-link" disabled={loading||busy} onClick={()=>setReload(n=>n+1)}>Tải lại</button></p>}
    {length&&<GradingWordCount length={length} showMinimum={!job}/>}
    {!job&&<button className="button secondary" disabled={disabled || !canRequest} onClick={()=>void start()}>{loading?"Đang tải…":busy?"Đang gửi…":"Đánh giá phiên bản này"}</button>}
    {job&&<><p className="small muted">{job.model} · {job.rubricVersion} · {job.promptVersion}</p>{job.scoring?.criteria.map(s=><div key={s.criterion}><strong>{s.criterion} · {s.score.toFixed(1)}</strong>{quote(s)}<p>{s.reason}</p></div>)}
      {job.explanation&&<><h4>Ưu tiên khi sửa bài</h4><p>{job.explanation.summary}</p><ol>{job.explanation.priorities.map((p,i)=><li key={i}>{quote(p)}{p.suggestion}</li>)}</ol></>}
      {pending(job)&&<p role="status">{job.stage==="explanation"?"Đang giải thích kết quả…":"Đang đánh giá bốn tiêu chí…"}</p>}
      {job.status==="failed"&&<p role="alert">{failure(job)} {job.attempts<6&&<button className="text-link" disabled={disabled} onClick={()=>void start()}>{job.scoring?"Thử lại phần giải thích":"Thử đánh giá lại"}</button>}</p>}</>}
    {highlight && text!==undefined && <Modal title={"Bản nộp V"+versionNo} onClose={()=>setHighlight(undefined)}>
      <SubmittedEssay text={text} highlight={highlight}/>
    </Modal>}
  </section>;
}

