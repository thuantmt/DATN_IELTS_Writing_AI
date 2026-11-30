import { useCallback, useEffect, useRef, useState } from "react";
import { Bell } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../../shared/api/client";
import { useSession } from "../../shared/api/session";
import { Heading, Modal } from "../../shared/components/ui";
import { dateTime, post, Result, useAction } from "../courses/service";
import { Composer } from "./Composer";
import "./notifications.css";

type Message = {title:string;body:string;target:string|null;createdAt:string;senderName:string|null;senderRole:string|null};
type Delivery = {id:string;readAt:string|null;notification:Message};
type Batch = {rows:Delivery[];count:number;next:string|null};
export const roles:Record<string,string> = {teacher:"Giảng viên",admin:"Quản trị viên",learner:"Học viên"};
const refreshEvent="writepath:notifications";

function useInbox(unread=false, pages=1) {
  const [data,setData]=useState<Batch>();
  const [error,setError]=useState("");
  const sequence=useRef(0);
  const refresh=useCallback(async()=>{
    const current=++sequence.current;
    const rows:Delivery[]=[];
    let next:string|null=null, count=0;
    try {
      for(let i=0;i<pages;i++){
        const query=new URLSearchParams({unread:unread?"1":"0"});
        if(next) query.set("cursor",next);
        const batch:Batch=await api("/notifications?"+query);
        if(current!==sequence.current) return;
        rows.push(...batch.rows);
        if(i===0) count=batch.count;
        next=batch.next;
        if(!next) break;
      }
      setData({rows,count,next}); setError("");
    } catch(e){if(current===sequence.current) setError((e as Error).message);}
  },[unread,pages]);
  useEffect(()=>{
    const visible=()=>{if(!document.hidden) void refresh();};
    visible();
    const timer=window.setInterval(visible,15000);
    document.addEventListener("visibilitychange",visible);
    window.addEventListener(refreshEvent,visible);
    return ()=>{
      sequence.current++;
      clearInterval(timer);
      document.removeEventListener("visibilitychange",visible);
      window.removeEventListener(refreshEvent,visible);
    };
  },[refresh]);
  return {data,error,refresh};
}

function Inbox({inbox,compact=false,close}:{inbox:ReturnType<typeof useInbox>;compact?:boolean;close?:()=>void}) {
  const navigate=useNavigate();
  const action=useAction();
  const [detail,setDetail]=useState<Message|null>(null);
  const {data,error,refresh}=inbox;
  const rows=compact?data?.rows.slice(0,5):data?.rows;
  function open(item:Delivery){
    void action.run(async()=>{
      if(!item.readAt) await post("/notifications/"+item.id+"/read");
      window.dispatchEvent(new Event(refreshEvent));
      if(item.notification.target){close?.();navigate(item.notification.target);}
      else setDetail(item.notification);
    });
  }
  return <>
    {error && <p role="alert">{error} <button className="text-link" onClick={refresh}>Thử lại</button></p>}
    {!data && !error && <p role="status">Đang tải…</p>}
    {!!data?.count && <button className="text-link" disabled={action.busy} onClick={()=>action.run(
      ()=>post("/notifications/read-all"),()=>window.dispatchEvent(new Event(refreshEvent)),
    )}>Đánh dấu tất cả đã đọc</button>}
    <Result action={action}/>
    {rows && !rows.length && <p>Bạn chưa có thông báo.</p>}
    {rows?.map(item=>{
      const msg=item.notification;
      return <button key={item.id} className="notification-row" disabled={action.busy} onClick={()=>open(item)}>
        <span className={"notification-dot"+(item.readAt?" read":"")} aria-label={item.readAt?"Đã đọc":"Chưa đọc"} role="img"/>
        <span><strong>{msg.title}</strong><span className="notification-excerpt">{msg.body}</span>
          <small>{msg.senderName && msg.senderName+" · "+roles[msg.senderRole!]+" · "}{dateTime(msg.createdAt)}</small></span>
      </button>;
    })}
    {detail && <Modal title={detail.title} onClose={()=>setDetail(null)}>
      <small>{detail.senderName && detail.senderName+" · "+roles[detail.senderRole!]+" · "}{dateTime(detail.createdAt)}</small>
      <p className="notification-body">{detail.body}</p>
    </Modal>}
  </>;
}

export function NotificationBell(){
  const inbox=useInbox();
  const [open,setOpen]=useState(false);
  const wrapper=useRef<HTMLDivElement>(null),button=useRef<HTMLButtonElement>(null);
  function close(){setOpen(false);button.current?.focus();}
  useEffect(()=>{
    if(!open) return;
    const outside=(e:PointerEvent)=>{if(!wrapper.current?.contains(e.target as Node)) setOpen(false);};
    const escape=(e:KeyboardEvent)=>{if(e.key==="Escape" && !document.querySelector("dialog[open]")) close();};
    document.addEventListener("pointerdown",outside);document.addEventListener("keydown",escape);
    return ()=>{document.removeEventListener("pointerdown",outside);document.removeEventListener("keydown",escape);};
  },[open]);
  const count=inbox.data?.count??0;
  return <div className="notification-bell" ref={wrapper}>
    <button className="icon-button" ref={button} aria-label={"Thông báo, "+count+" chưa đọc"} aria-expanded={open}
      onClick={()=>{setOpen(!open);if(!open) void inbox.refresh();}}>
      <Bell size={21}/>{count>0 && <span className="notification-count">{count>99?"99+":count}</span>}
    </button>
    {open && <section aria-label="Thông báo mới nhất" className="notification-popover">
      <h2>Thông báo</h2><Inbox inbox={inbox} compact close={close}/>
      <Link to="/notifications" className="text-link" onClick={close}>Xem tất cả</Link>
    </section>}
  </div>;
}

export function NotificationsPage(){
  const {user}=useSession();
  const [unread,setUnread]=useState(false),[pages,setPages]=useState(1),[compose,setCompose]=useState(false);
  const inbox=useInbox(unread,pages);
  return <><Heading title="Thông báo" action={user?.role!=="learner" && <button className="button" onClick={()=>setCompose(true)}>Gửi thông báo</button>}/>
    <section className="card notifications-page">
      <label className="field">Hiển thị<select value={String(unread)} onChange={e=>{setUnread(e.target.value==="true");setPages(1);}}>
        <option value="false">Tất cả</option><option value="true">Chưa đọc</option></select></label>
      <Inbox inbox={inbox}/>{inbox.data?.next && <button className="button secondary" onClick={()=>setPages(p=>p+1)}>Tải thêm</button>}
    </section>{compose && <Composer close={()=>setCompose(false)}/>}</>;
}
