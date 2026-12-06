import {useState} from "react";
import {api,ApiError} from "../../shared/api/client";
import {useSession} from "../../shared/api/session";
import {Badge,Empty,Heading,Modal} from "../../shared/components/ui";
import {errorText,useEditorialResource} from "./editorialApi";
import type {Term} from "./editorialApi";
import {skillsForTask} from "../../shared/domain/writingSkills";
type Author={id:string;displayName:string};
type Version={id:string;questionId:string;versionNo:number;task:string;title:string;type:string;topic:string;skills:string[];prompt:string;source:string;rights:string|null;imageUrl:string|null;
  referenceData:unknown;task1Reference:{status:"ready";data:unknown}|{status:"needs_review";issues:string[]}|null;
  premium:boolean;status:string;author:Author|null;reviewer:Author|null;rationale:string|null;editorialEvents:{action:string;reason:string|null;actor:Author}[]};
type Assignment={id:string;task:string;author:Author;brief:string;dueAt:string;questionVersionId:string|null};
type Data={versions:Version[];assignments:Assignment[];authors:{user:Author;task:string}[];permissions:{task:string;author:boolean;review:boolean}[]};
type Edit={kind:"create"|"edit"|"revise";v?:Version;assignment?:Assignment};
const names:Record<string,string>={draft:"Bản nháp",review:"Chờ phản biện",approved:"Chờ xuất bản",published:"Đã xuất bản"};
const stages:Record<string,string>={created:"Tạo nháp",submit:"Gửi phản biện",approve:"Duyệt học thuật",return:"Yêu cầu sửa",publish:"Xuất bản"};
export function Content({admin=false}:{admin?:boolean}){
  const {user}=useSession(), store=useEditorialResource<Data>("/editorial"), taxonomy=useEditorialResource<Term[]>("/editorial/taxonomy");
  const [view,setView]=useState<string|null>(null),[edit,setEdit]=useState<Edit|null>(null),[assign,setAssign]=useState(false);
  const [reason,setReason]=useState(""),[rights,setRights]=useState(false);
  const {data,busy,error}=store,v=data?.versions.find(q=>q.id===view);
  const tasks=data?.permissions.filter(p=>p.author).map(p=>p.task)||[];
  const alert=error&&<p role="alert">{error} <button className="text-link" onClick={store.refresh}>Tải lại</button></p>;
  const change=(suffix:string,body:unknown)=>void store.act(()=>api("/question-versions/"+view+"/"+suffix,{method:"POST",body}),()=>setView(null));
  return <><Heading eyebrow={admin?"ĐIỀU PHỐI NỘI DUNG":"BIÊN SOẠN & PHẢN BIỆN"} title="Phiên bản đề và nhiệm vụ biên soạn"
    description={admin?"Kiểm tra nguồn, quyền sử dụng và kết luận phản biện trước khi xuất bản.":"Soạn đề và phản biện theo Task được giao."}
    action={admin?<button className="button" onClick={()=>setAssign(true)}>Giao nhiệm vụ soạn đề</button>:tasks.length>0&&<button className="button" onClick={()=>setEdit({kind:"create"})}>Soạn đề</button>}/>
    {alert}{!data&&!error&&<p role="status">Đang tải học liệu…</p>}
    {data&&<><h2>Nhiệm vụ biên soạn</h2><div className="card">{!data.assignments.length&&<p>Chưa có nhiệm vụ.</p>}{data.assignments.map(a=><div className="action-row" key={a.id}><div><strong>{a.brief}</strong><p>{a.task} · {a.author.displayName} · Hạn {new Date(a.dueAt).toLocaleString("vi-VN")}</p></div>
      {a.questionVersionId?<Badge>Đã có bản soạn</Badge>:!admin&&<button className="button secondary" onClick={()=>setEdit({kind:"create",assignment:a})}>Soạn đề được giao</button>}</div>)}</div>
    <h2>Phiên bản đề</h2>{!data.versions.length?<Empty title="Chưa có đề trong phạm vi phụ trách" description="Đề soạn và đề cần phản biện sẽ xuất hiện tại đây."/>:
    <div className="card table-scroll"><table><thead><tr><th>Đề luyện</th><th>Tác giả</th><th>Trạng thái</th></tr></thead><tbody>{data.versions.map(q=><tr key={q.id}><td><button className="text-link" onClick={()=>{setView(q.id);setReason("");setRights(false);}}>{q.title}</button><small>{q.task} · V{q.versionNo}</small></td><td>{q.author?.displayName||"WritePath"}</td><td><Badge>{names[q.status]}</Badge></td></tr>)}</tbody></table></div>}</>}
    {v&&<Modal title={v.title} onClose={()=>setView(null)}><p>{v.task} · V{v.versionNo} · {names[v.status]}</p><p>{v.prompt}</p>{v.imageUrl&&<img style={{maxWidth:"100%"}} src={v.imageUrl} alt="Hình của đề Task 1"/>}{v.referenceData!=null&&<pre style={{whiteSpace:"pre-wrap"}}>{JSON.stringify(v.referenceData,null,2)}</pre>}
      {v.task1Reference?.status==="needs_review"&&<div className="notice warning">
        <div><strong>Cần bổ sung dữ liệu đối chiếu</strong><ul>{v.task1Reference.issues.map(issue=><li key={issue}>{issue}</li>)}</ul></div>
      </div>}
      {v.skills.length>0 && <p>Kỹ năng luyện tập · {v.skills.join(", ")}</p>}
      <p>Nguồn học liệu · {v.source}</p><p>Quyền sử dụng · {v.rights}</p>{v.rationale&&<p>Phản biện · {v.reviewer?.displayName} · {v.rationale}</p>}
      {v.editorialEvents.length>0&&<details><summary>Lịch sử xử lý</summary><ul>{v.editorialEvents.map((e,i)=><li key={i}>{stages[e.action]} · {e.actor.displayName} {e.reason&&"· "+e.reason}</li>)}</ul></details>}
      {alert}
      {user?.id===v.author?.id&&tasks.includes(v.task)&&v.status==="draft"&&<div className="inline"><button className="button secondary" onClick={()=>{setView(null);setEdit({kind:"edit",v});}}>Sửa nháp</button><button className="button" disabled={busy} onClick={()=>change("submit-review",{})}>Gửi phản biện</button></div>}
      {user?.id===v.author?.id&&tasks.includes(v.task)&&v.status==="published"&&<button className="button" onClick={()=>{setView(null);setEdit({kind:"revise",v});}}>Soạn phiên bản mới</button>}
      {!admin&&v.status==="review"&&user?.id!==v.author?.id&&data?.permissions.some(p=>p.review&&p.task===v.task)&&<><label className="field">Kết luận phản biện<textarea value={reason} onChange={e=>setReason(e.target.value)}/></label>
      <div className="inline">{["approve","return"].map(verdict=><button className="button secondary" key={verdict} disabled={busy||!reason.trim()} onClick={()=>change("review",{rationale:reason,verdict})}>{verdict==="approve"?"Duyệt học thuật":"Yêu cầu sửa"}</button>)}</div></>}
      {admin&&v.status==="approved"&&<><label><input type="checkbox" checked={rights} onChange={e=>setRights(e.target.checked)}/> Đã kiểm tra nguồn và quyền sử dụng.</label>
      <label className="field">Căn cứ xuất bản<textarea value={reason} onChange={e=>setReason(e.target.value)}/></label><button className="button" disabled={busy||!rights||!reason.trim()} onClick={()=>change("publish",{rightsConfirmed:rights,reason})}>Xuất bản</button></>}
    </Modal>}
    {edit&&<DraftForm edit={edit} tasks={tasks} terms={taxonomy.data||[]} close={()=>setEdit(null)} done={()=>{store.refresh();setEdit(null);}}/>}
    {assign&&<Modal title="Giao nhiệm vụ soạn đề" onClose={()=>setAssign(false)}>{alert}<form onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);const [authorId,task]=String(f.get("choice")).split("|");
      const brief=String(f.get("brief")||"").trim(), dueAt=new Date(String(f.get("dueAt")));
      const briefField=e.currentTarget.elements.namedItem("brief") as HTMLTextAreaElement;
      const dueField=e.currentTarget.elements.namedItem("dueAt") as HTMLInputElement;
      briefField.setCustomValidity(brief?"":"Nhập nội dung yêu cầu biên soạn.");
      dueField.setCustomValidity(+dueAt>Date.now()?"":"Chọn hạn hoàn thành ở tương lai.");
      if(!e.currentTarget.reportValidity()) return;
      void store.act(()=>api("/editorial/assignments",{method:"POST",body:{authorId,task,brief,dueAt:dueAt.toISOString()}}),()=>setAssign(false));}}>
      <label className="field">Giảng viên và Task<select required name="choice">{data?.authors.map(a=><option key={a.user.id+a.task} value={a.user.id+"|"+a.task}>{a.user.displayName} · {a.task}</option>)}</select></label>
      <label className="field">Yêu cầu<textarea required maxLength={2000} name="brief" onInput={e=>e.currentTarget.setCustomValidity("")}/></label><label className="field">Hạn hoàn thành<input type="datetime-local" required name="dueAt" onInput={e=>e.currentTarget.setCustomValidity("")}/></label><button className="button" disabled={busy||!data?.authors.length}>Giao nhiệm vụ</button></form></Modal>}
  </>;
}
function DraftForm({edit,tasks,terms,close,done}:{edit:Edit;tasks:string[];terms:Term[];close:()=>void;done:()=>void}){
  const v=edit.v,[task,setTask]=useState(v?.task||edit.assignment?.task||tasks[0]),[image,setImage]=useState(v?.imageUrl||""),[busy,setBusy]=useState(false),[error,setError]=useState("");
  const [fields,setFields]=useState<Record<string,string>>({});
  const initialReference=v?.task1Reference?.status==="ready"?v.task1Reference.data:v?.referenceData;
  return <Modal title={edit.kind==="edit"?"Sửa bản nháp":edit.kind==="revise"?"Soạn phiên bản mới":"Soạn đề"} onClose={close}><form onSubmit={async e=>{
    e.preventDefault();setBusy(true);setError("");setFields({});const f=new FormData(e.currentTarget);
    try{let referenceData=null;if(task==="Task 1"){try{referenceData=JSON.parse(String(f.get("reference")));}catch{setFields({referenceData:"Dữ liệu đối chiếu phải là JSON hợp lệ."});return;}}
      await api(edit.kind==="edit"?"/question-versions/"+v?.id:"/questions",{method:edit.kind==="edit"?"PATCH":"POST",body:{...Object.fromEntries(f),task,imageUrl:image,referenceData,premium:f.has("premium"),
        skills:f.getAll("skills"),parentVersionId:edit.kind==="revise"?v?.id:undefined,assignmentId:edit.assignment?.id}});done();
    }catch(e){if(e instanceof ApiError && e.fields)setFields(e.fields);else setError(errorText(e));}finally{setBusy(false);}
  }}>
    <label className="field">Task<select value={task} disabled={!!v||!!edit.assignment} onChange={e=>setTask(e.target.value)}>{tasks.map(t=><option key={t}>{t}</option>)}</select></label>
    <label className="field">Tiêu đề<input required name="title" defaultValue={v?.title}/></label>
    <fieldset><legend>Kỹ năng luyện tập (tùy chọn)</legend>{skillsForTask(task).map(([code,name])=><label key={code} className="inline"><input type="checkbox" name="skills" value={code} defaultChecked={v?.skills.includes(code)}/> {code} · {name}</label>)}</fieldset>
    {(["topic","type"] as const).map(k=><label key={k} className="field">{k==="topic"?"Chủ đề":"Dạng đề"}<input required list={k+"-terms"} name={k} defaultValue={v?.[k]}/><datalist id={k+"-terms"}>{terms.filter(t=>t.kind===k&&t.active).map(t=><option key={t.id} value={t.code}>{t.label}</option>)}</datalist></label>)}
    <label className="field">Nội dung đề<textarea required name="prompt" defaultValue={v?.prompt}/></label>
    {task==="Task 1"&&<><label className="field">Hình đề (URL HTTPS hoặc tệp ảnh)<input aria-invalid={Boolean(fields.imageUrl)} aria-describedby={fields.imageUrl?"question-image-error":undefined} value={image.startsWith("data:")?"":image} placeholder={image.startsWith("data:")?"Đã chọn ảnh":"https://"} onChange={e=>setImage(e.target.value)}/>
      <input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>{const file=e.target.files?.[0];if(!file)return;if(file.size>60000){setError("Chọn ảnh tối đa 60 KB hoặc dùng URL HTTPS.");return;}const reader=new FileReader();reader.onload=()=>{setImage(String(reader.result));setError("");};reader.readAsDataURL(file);}}/></label>
      {fields.imageUrl&&<p id="question-image-error" role="alert">{fields.imageUrl}</p>}
      <label className="field">Dữ liệu đối chiếu JSON<textarea required name="reference" aria-invalid={Boolean(fields.referenceData)} aria-describedby={fields.referenceData?"question-reference-error":undefined} defaultValue={initialReference?JSON.stringify(initialReference,null,2):""}/></label>
      {fields.referenceData&&<p id="question-reference-error" role="alert">{fields.referenceData}</p>}</>}
    <label className="field">Nguồn học liệu<input required name="source" defaultValue={v?.source}/></label><label className="field">Quyền sử dụng<textarea required name="rights" defaultValue={v?.rights||""}/></label>
    <label><input type="checkbox" name="premium" defaultChecked={v?.premium}/> Đề riêng của khóa</label>{error&&<p role="alert">{error}</p>}
    <button className="button" disabled={busy}>{busy?"Đang lưu…":"Lưu bản nháp"}</button></form></Modal>;
}
export default Content;

