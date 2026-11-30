import { useState } from "react";
import { api } from "../../shared/api/client";
import { useSession } from "../../shared/api/session";
import { Modal } from "../../shared/components/ui";
import { post, Result, State, useAction, useResource } from "../courses/service";

type Options={users:{id:string;displayName:string;email:string}[];groups:{id:string;name:string}[]};
export function Composer({close}:{close:()=>void}){
  const {user}=useSession();
  const choices=useResource(()=>api<Options>("/notifications/audiences"));
  const [scope,setScope]=useState("group"),[ids,setIds]=useState<string[]>([]);
  const [title,setTitle]=useState(""),[body,setBody]=useState("");
  const [preview,setPreview]=useState<{count:number;signature:string}|null>(null);
  const [sent,setSent]=useState(false),[key]=useState(()=>crypto.randomUUID());
  const action=useAction();
  const options=scope==="user"?choices.data?.users.map(u=>({id:u.id,name:u.displayName+" · "+u.email})):
    scope==="role"?[{id:"learner",name:"Học viên"},{id:"teacher",name:"Giảng viên"}]:choices.data?.groups;
  function submit(){
    void action.run(async()=>{
      if(!preview){setPreview(await post("/notifications/preview",{scope,ids}));return;}
      await post("/notifications/send",{scope,ids,title,body,signature:preview.signature},key);
      setSent(true);window.dispatchEvent(new Event("writepath:notifications"));
    });
  }
  return <Modal title="Gửi thông báo" onClose={()=>{if(!action.busy)close();}}>
    {!choices.data?<State resource={choices}/>:sent?<><p role="status">Đã gửi đến {preview?.count} người nhận.</p>
      <button className="button" onClick={close}>Đóng</button></>:<form onSubmit={e=>{e.preventDefault();submit();}}>
      {preview?<><h3>{title}</h3><p className="notification-body">{body}</p>
        <p>Đối tượng: {options?.filter(o=>ids.includes(o.id)).map(o=>o.name).join(", ")}</p>
        <p><strong>{preview.count} người nhận</strong></p></>:<>
        <label className="field">Đối tượng<select value={scope} onChange={e=>{setScope(e.target.value);setIds([]);}}>
          <option value="group">Nhóm học</option><option value="user">Tài khoản</option>
          {user?.role==="admin" && <option value="role">Vai trò</option>}</select></label>
        <label className="field">Người nhận<select multiple required value={ids}
          onChange={e=>setIds(Array.from(e.target.selectedOptions,o=>o.value))}>
          {options?.map(o=><option key={o.id} value={o.id}>{o.name}</option>)}</select></label>
        <label className="field">Tiêu đề<input required maxLength={160} value={title} onChange={e=>setTitle(e.target.value)}/></label>
        <label className="field">Nội dung<textarea required maxLength={5000} value={body} onChange={e=>setBody(e.target.value)}/></label>
      </>}
      <Result action={action}/><div className="modal-actions">
        {preview && <button type="button" className="button secondary" disabled={action.busy} onClick={()=>setPreview(null)}>Chỉnh sửa</button>}
        <button className="button" disabled={action.busy || !ids.length || !title.trim() || !body.trim() || preview?.count===0}>
          {preview?"Xác nhận gửi":"Kiểm tra người nhận"}</button></div>
    </form>}
  </Modal>;
}
