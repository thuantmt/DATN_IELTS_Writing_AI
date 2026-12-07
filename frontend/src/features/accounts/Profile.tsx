import { Link } from "react-router-dom";
import { api } from "../../shared/api/client";
import type { User } from "../../shared/api/session";
import { Heading } from "../../shared/components/ui";
import { State, useResource } from "../courses/service";
import { ChangePasswordForm } from "./ChangePasswordForm";
import "./accounts.css";

export type Permission = {task:string;author:boolean;review:boolean;mark:boolean};
type Identity = Omit<User,"role">;
type EnrolledCourse = {id:string;startsAt:string;expiresAt:string;group:{name:string;courseTitle:string}};
type Learner = Identity & {role:"learner";targetBand:number;singleCredits:number;courseCredits:number;enrollments:EnrolledCourse[]};
type Teacher = Identity & {role:"teacher";groups:{id:string;name:string;courseTitle:string}[];permissions:Permission[]};
export type AccountProfile = Learner | Teacher | (Identity & {role:"admin"});
export const roleNames = {learner:"Học viên",teacher:"Giảng viên",admin:"Quản trị viên"};
const capabilities = {author:"Soạn đề",review:"Phản biện",mark:"Chấm bài"} as const;
type Props = {profile:AccountProfile;personal?:boolean;busy?:boolean;onPermission?:(p:Permission)=>void};

export function ProfileDetails({profile,personal=false,busy=false,onPermission}:Props) {
  const now=Date.now();
  const courses=profile.role==="learner" ? profile.enrollments.filter(e=>!personal || (Date.parse(e.startsAt)<=now && Date.parse(e.expiresAt)>now)) : [];
  return <div className="account-details">
    <section className="card"><h2>Thông tin tài khoản</h2>
      <dl><dt>Họ tên</dt><dd>{profile.displayName}</dd><dt>Email</dt><dd>{profile.email}</dd>
      <dt>Vai trò</dt><dd>{roleNames[profile.role]}</dd><dt>Trạng thái</dt><dd>{profile.active?"Hoạt động":"Đã khóa"}</dd></dl>
    </section>
    {profile.role==="learner" && <>
      <section className="card"><h2>Thông tin học tập</h2><dl>
        <dt>Mục tiêu IELTS</dt><dd>Band {profile.targetBand}</dd>
        <dt>Lượt chấm lẻ còn hiệu lực</dt><dd>{profile.singleCredits}</dd>
        <dt>Lượt chấm thuộc khóa còn hiệu lực</dt><dd>{profile.courseCredits}</dd>
      </dl>{personal && <Link to="/account/orders">Lịch sử mua hàng</Link>}</section>
      <section className="card"><h2>{personal?"Khóa đang học":"Khóa đã ghi danh"}</h2>
        {courses.length?courses.map(e=><p key={e.id}><strong>{e.group.courseTitle}</strong> · {e.group.name}<br/>
          {new Date(e.startsAt).toLocaleDateString("vi-VN")} – {new Date(e.expiresAt).toLocaleDateString("vi-VN")}</p>):
          <p>{personal?"Chưa có khóa học đang hoạt động.":"Chưa ghi danh khóa học nào."}</p>}
        {personal && <Link to={courses.length?"/group":"/courses"}>{courses.length?"Vào khóa của tôi":"Xem khóa luyện"}</Link>}
      </section>
    </>}
    {profile.role==="teacher" && <>
      <section className="card"><h2>Nhóm phụ trách</h2>
        {profile.groups.length?profile.groups.map(g=><p key={g.id}>{g.name} · {g.courseTitle}</p>):<p>Chưa phụ trách nhóm nào.</p>}
      </section>
      <section className="card"><h2>Quyền chuyên môn</h2>
        {["Task 1","Task 2"].map(task=>{
          const permission=profile.permissions.find(p=>p.task===task)??{task,author:false,review:false,mark:false};
          return <fieldset key={task}><legend>{task}</legend>
            {(Object.keys(capabilities) as (keyof typeof capabilities)[]).map(key=><label key={key}>
              {onPermission?<input type="checkbox" checked={permission[key]} disabled={busy || !profile.active}
                onChange={()=>onPermission({...permission,[key]:!permission[key]})}/>:null}
              {capabilities[key]}{!onPermission && (permission[key]?" · Đã cấp":" · Chưa cấp")}
            </label>)}
          </fieldset>;
        })}
      </section>
    </>}
  </div>;
}

export function MyAccount(){
  const resource=useResource(()=>api<AccountProfile>("/me/profile"));
  if(!resource.data) return <State resource={resource}/>;
  return <><Heading title={"Tài khoản "+roleNames[resource.data.role].toLocaleLowerCase("vi")} />
    <ProfileDetails profile={resource.data} personal/>
    <ChangePasswordForm /></>;
}
