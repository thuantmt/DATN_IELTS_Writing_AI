import { useCallback,useEffect,useState } from "react";
import { api } from "../../shared/api/client";
import type { User } from "../../shared/api/session";
import { Heading } from "../../shared/components/ui";
type Permission={task:string;author:boolean;review:boolean;mark:boolean};
type Account=User&{permissions:Permission[]};
const labels={author:"Soạn đề",review:"Phản biện",mark:"Chấm bài"} as const;
export function AdminUsers(){
  const [users,setUsers]=useState<Account[]>([]),[busy,setBusy]=useState(false),[loading,setLoading]=useState(true),[message,setMessage]=useState(""),[reason,setReason]=useState("");
  const refresh=useCallback(async()=>{setLoading(true);try{setUsers(await api<Account[]>("/admin/users"));}catch(e){setMessage((e as Error).message);}finally{setLoading(false);}},[]);
  useEffect(()=>{void refresh();},[refresh]);
  async function change(path:string,method:string,body:unknown){
    setMessage("");setBusy(true);
    try{await api(path,{method,body});setMessage("Đã cập nhật quyền tài khoản.");await refresh();}
    catch(e){setMessage((e as Error).message);}finally{setBusy(false);}
  }
  return <><Heading eyebrow="QUẢN TRỊ" title="Người dùng & quyền" description="Cấp quyền giảng viên theo Task và quản lý trạng thái đăng nhập."/>
    <label className="field">Lý do đổi vai trò hoặc khóa/mở tài khoản<input maxLength={500} value={reason} onChange={e=>setReason(e.target.value)}/></label>
    {message && <p role="status">{message}</p>}
    {loading?<p role="status">Đang tải tài khoản…</p>:<div className="card table-scroll"><table><thead><tr><th>Tài khoản</th><th>Vai trò</th><th>Quyền theo Task</th><th>Trạng thái</th></tr></thead><tbody>{users.map(u=><tr key={u.id}><td><strong>{u.displayName}</strong><small>{u.email}</small></td><td>{u.role}<br/>{u.role!=="admin"&&<button className="text-link" disabled={busy||!reason.trim()} onClick={()=>change("/admin/users/"+u.id,"PATCH",{role:u.role==="learner"?"teacher":"learner",reason})}>{u.role==="learner"?"Cấp vai trò giảng viên":"Chuyển về người học"}</button>}</td><td>{u.role==="teacher"&&["Task 1","Task 2"].map(task=>{const p=u.permissions.find(x=>x.task===task)||{task,author:false,review:false,mark:false};return <fieldset key={task}><legend>{task}</legend>{(Object.keys(labels) as (keyof typeof labels)[]).map(k=><label key={k}><input type="checkbox" checked={p[k]} disabled={busy||!u.active} onChange={()=>change("/admin/teachers/"+u.id+"/permissions","PUT",{...p,[k]:!p[k]})}/>{labels[k]} </label>)}</fieldset>;})}</td><td>{u.active?"Hoạt động":"Đã khóa"}<br/><button className="text-link" disabled={busy||!reason.trim()} onClick={()=>change("/admin/users/"+u.id,"PATCH",{active:!u.active,reason})}>{u.active?"Khóa":"Mở khóa"}</button></td></tr>)}</tbody></table></div>}
    <button className="button secondary" disabled={busy||loading} onClick={refresh}>Tải lại</button></>;
}

