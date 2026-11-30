import { useState } from "react";
import { NavLink } from "react-router-dom";
import { api } from "../../shared/api/client";
import type { User } from "../../shared/api/session";
import { Heading, Modal } from "../../shared/components/ui";
import { ProfileDetails, roleNames, type AccountProfile, type Permission } from "../accounts/Profile";
import { Result, State, useAction, useResource } from "../courses/service";

type Role=User["role"];
type Directory={rows:(User & {teachingGroups?:{id:string;name:string}[]})[];total:number;page:number;pages:number};
const routes={learner:"learners",teacher:"teachers",admin:"admins"};

function AccountDetail({id,close,changed}:{id:string;close:()=>void;changed:(message:string)=>void}){
  const detail=useResource(()=>api<AccountProfile>("/admin/users/"+encodeURIComponent(id)),[id]);
  const [reason,setReason]=useState("");
  const [edits,setEdits]=useState<Record<string,Permission>>({});
  const action=useAction();
  const profile=detail.data;
  function update(fields:{role?:Role;active?:boolean}){
    void action.run(()=>api("/admin/users/"+id,{method:"PATCH",body:{...fields,reason}}),
      ()=>changed(fields.role?"Đã chuyển "+profile?.displayName+" sang danh sách "+roleNames[fields.role]+".":"Đã cập nhật trạng thái tài khoản."));
  }
  function savePermission(p:Permission){
    const before=edits;
    void action.run(async()=>{
      setEdits({...before,[p.task]:p});
      try {
        await api("/admin/teachers/"+id+"/permissions",{method:"PUT",body:p});
      } catch(error) {
        setEdits(before);
        throw error;
      }
    },undefined,"Đã cập nhật quyền chuyên môn.");
  }
  return <Modal title="Chi tiết tài khoản" onClose={close}>
    {!profile?<State resource={detail}/>:<>
      <ProfileDetails profile={profile.role==="teacher"?{...profile,permissions:[
        ...Object.values(edits),...profile.permissions.filter(p=>!edits[p.task]),
      ]}:profile} busy={action.busy} onPermission={savePermission}/>
      <label className="field">Lý do đổi vai trò hoặc khóa/mở tài khoản
        <input maxLength={500} value={reason} onChange={e=>setReason(e.target.value)}/></label>
      <div className="modal-actions">
        {profile.role!=="admin" && <button className="button secondary" disabled={action.busy||!reason.trim()}
          onClick={()=>update({role:profile.role==="learner"?"teacher":"learner"})}>
          {profile.role==="learner"?"Cấp vai trò giảng viên":"Chuyển về người học"}</button>}
        <button className="button secondary" disabled={action.busy||!reason.trim()} onClick={()=>update({active:!profile.active})}>
          {profile.active?"Khóa":"Mở khóa"}</button>
      </div>
    </>}<Result action={action}/>
  </Modal>;
}

export function AdminUsers({role}:{role:Role}){
  const [search,setSearch]=useState(""),[status,setStatus]=useState("all"),[page,setPage]=useState(1);
  const [selected,setSelected]=useState(""),[notice,setNotice]=useState("");
  const query=new URLSearchParams({role,q:search.trim(),status,page:String(page)}).toString();
  const resource=useResource(()=>api<Directory>("/admin/accounts?"+query),[query]);
  const directory=resource.data;
  return <><Heading eyebrow="QUẢN TRỊ" title="Người dùng & quyền"/>
    <nav className="account-tabs" aria-label="Loại tài khoản">
      {(Object.keys(routes) as Role[]).map(r=><NavLink key={r} className={({isActive})=>"button secondary"+(isActive?" active":"")}
        to={"/admin/users/"+routes[r]}>{roleNames[r]}</NavLink>)}
    </nav>
    <section className="card account-directory">
      <h2>Danh sách {roleNames[role].toLocaleLowerCase("vi")}</h2>
      <div className="account-filters"><label className="field">Tìm theo tên hoặc email
        <input type="search" maxLength={254} value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}}/></label>
        <label className="field">Trạng thái tài khoản<select value={status} onChange={e=>{setStatus(e.target.value);setPage(1);}}>
          <option value="all">Tất cả</option><option value="active">Hoạt động</option><option value="locked">Đã khóa</option>
        </select></label></div>
      {notice && <p role="status">{notice}</p>}
      {!directory?<State resource={resource}/>:<>
        <p>{directory.total} tài khoản</p>
        {directory.rows.length?<div className="table-scroll"><table><thead><tr><th>Tài khoản</th><th>Trạng thái</th>
          {role==="teacher" && <th>Nhóm phụ trách</th>}<th>Chi tiết</th></tr></thead><tbody>
          {directory.rows.map(u=><tr key={u.id}><td><strong>{u.displayName}</strong><small>{u.email}</small></td>
            <td>{u.active?"Hoạt động":"Đã khóa"}</td>{role==="teacher" && <td>{u.teachingGroups?.map(g=>g.name).join(", ")||"Chưa phụ trách nhóm nào."}</td>}
            <td><button className="text-link" onClick={()=>{setSelected(u.id);setNotice("");}}>Xem chi tiết</button></td></tr>)}
        </tbody></table></div>:<p>Không tìm thấy tài khoản phù hợp.</p>}
        {directory.pages>1 && <div className="account-pagination"><button className="button secondary" disabled={directory.page===1}
          onClick={()=>setPage(directory.page-1)}>Trang trước</button><span>{directory.page} / {directory.pages}</span>
          <button className="button secondary" disabled={directory.page===directory.pages} onClick={()=>setPage(directory.page+1)}>Trang sau</button></div>}
      </>}
    </section>{selected && <AccountDetail id={selected} close={()=>setSelected("")} changed={msg=>{setSelected("");setNotice(msg);resource.reload();}}/>}
  </>;
}
