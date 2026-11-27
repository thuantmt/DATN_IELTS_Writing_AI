import {useState} from "react";
import {api} from "../../shared/api/client";
import {Badge,Modal} from "../../shared/components/ui";
import {useEditorialResource} from "./editorialApi";
import type {Term} from "./editorialApi";
const kinds:Record<string,string>={topic:"Chủ đề",type:"Dạng đề",issue:"Mã lỗi"};
export function TaxonomySettings(){
  const s=useEditorialResource<Term[]>("/editorial/taxonomy"),[edit,setEdit]=useState<Term|null>(null);
  return <section className="card"><h2>Danh mục và mã lỗi</h2>
    {s.error&&<p role="alert">{s.error} <button className="text-link" onClick={s.refresh}>Tải lại</button></p>}
    <form onSubmit={e=>{e.preventDefault();const form=e.currentTarget;void s.act(()=>api("/admin/taxonomy",{method:"POST",body:Object.fromEntries(new FormData(form))}),()=>form.reset());}}>
      <label className="field">Danh mục<select name="kind">{Object.entries(kinds).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
      <label className="field">Mã ổn định<input required name="code"/></label><label className="field">Tên hiển thị<input required name="label"/></label><button className="button secondary" disabled={s.busy}>Thêm mục</button></form>
    {s.data===null&&!s.error&&<p>Đang tải danh mục…</p>}{s.data?.map(t=><div className="action-row" key={t.id}><div><strong>{t.label}</strong><small>{kinds[t.kind]} · {t.code} {t.active?"":"· Ngừng sử dụng"}</small></div><button className="text-link" onClick={()=>setEdit(t)}>Chỉnh sửa</button></div>)}
    {edit&&<Modal title={edit.label} onClose={()=>setEdit(null)}><form onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);void s.act(()=>api("/admin/taxonomy/"+edit.id,{method:"PATCH",body:{label:f.get("label"),active:f.has("active")}}),()=>setEdit(null));}}>
      <label className="field">Tên hiển thị<input name="label" required defaultValue={edit.label}/></label><label><input type="checkbox" name="active" defaultChecked={edit.active}/> Cho phép dùng trong nội dung mới</label>{s.error&&<p role="alert">{s.error}</p>}<button className="button" disabled={s.busy}>Lưu thay đổi</button></form></Modal>}
  </section>;
}
type Config={id:string;label:string;model:string;instructions:string;active:boolean;testedAt:string|null;testedTask:string|null};
type Probe={scoring:{criteria:{criterion:string;score:number}[]};explanation:{summary:string}};
export function AiSettings(){
  const s=useEditorialResource<{configs:Config[];configured:boolean}>("/admin/ai-configs");
  const catalog=useEditorialResource<{items:{id:string;title:string;task:string}[]}>("/questions");
  const [test,setTest]=useState<Config|null>(null),[result,setResult]=useState<Probe|null>(null);
  return <section className="card"><h2>Cấu hình phản hồi AI</h2>
    {s.error&&<p role="alert">{s.error} <button className="text-link" onClick={s.refresh}>Tải lại</button></p>}
    {s.data?<p>{s.data.configured?"Máy chủ đã có thông tin kết nối AI.":"Máy chủ cần AI_API_KEY và AI_MODEL để chạy thử."}</p>:<p>Đang tải cấu hình…</p>}
    <form onSubmit={e=>{e.preventDefault();const form=e.currentTarget;void s.act(()=>api("/admin/ai-configs",{method:"POST",body:Object.fromEntries(new FormData(form))}),()=>form.reset());}}>
      <label className="field">Tên phiên bản<input required name="label"/></label><label className="field">Model<input required name="model"/></label><label className="field">Hướng dẫn góp ý bổ sung<textarea required name="instructions"/></label>
      <button disabled={s.busy} className="button secondary">Tạo phiên bản</button></form>
    {s.data&&!s.data.configs.length&&<p>Chưa có phiên bản tùy chỉnh. Yêu cầu AI dùng cấu hình môi trường của máy chủ.</p>}
    {s.data?.configs.map(c=><div key={c.id} className="action-row"><div><strong>{c.label} · {c.model}</strong><p>{c.instructions}</p>
      {c.active?<Badge>Đang áp dụng</Badge>:<small>{c.testedAt?"Đã chạy thử "+c.testedTask:"Chưa chạy thử"}</small>}</div><div>
      <button className="text-link" onClick={()=>{setResult(null);setTest(c);}}>Chạy thử</button>
      {!c.active&&c.testedAt&&<button className="button secondary" disabled={s.busy} onClick={()=>void s.act(()=>api("/admin/ai-configs/"+c.id+"/activate",{method:"POST",body:{}}))}>Kích hoạt</button>}</div></div>)}
    {test&&<Modal title={"Chạy thử "+test.label} onClose={()=>setTest(null)}><p>Gửi một bài tham chiếu qua hai giai đoạn tới nhà cung cấp đã cấu hình.</p>
      <form onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);void s.act(async()=>setResult(await api<Probe>("/admin/ai-configs/"+test.id+"/test",{method:"POST",body:Object.fromEntries(f)})));}}>
      <label className="field">Đề tham chiếu<select required name="questionVersionId">{catalog.data?.items.map(q=><option key={q.id} value={q.id}>{q.task} · {q.title}</option>)}</select></label><label className="field">Bài tham chiếu<textarea required name="text" maxLength={16000}/></label>
      {catalog.error&&<p role="alert">{catalog.error} <button type="button" className="text-link" onClick={catalog.refresh}>Tải lại đề</button></p>}{s.error&&<p role="alert">{s.error}</p>}
      <button className="button" disabled={s.busy||!s.data?.configured||!catalog.data?.items.length}>{s.busy?"Đang chạy thử…":"Gửi bài tham chiếu"}</button></form>
      {result&&<><h3>Kết quả thử nghiệm</h3><p>{result.scoring.criteria.map(c=>c.criterion+" "+c.score).join(" · ")}</p><p>{result.explanation.summary}</p></>}
    </Modal>}
  </section>;
}

