import {createContext,useCallback,useContext,useEffect,useRef,useState} from "react";
import type {ReactNode} from "react";
import type {Role} from "../domain/types";
import {api,ApiError} from "./client";
export interface User {id:string;displayName:string;email:string;role:Role;active:boolean}
interface Session {
  user:User|null;loading:boolean;error:string;refresh:()=>Promise<User|null>;changed:()=>void;
  passwordChanged:boolean;completePasswordChange:()=>void;
}
const Context=createContext<Session>(null!);
export function SessionProvider({children}:{children:ReactNode}){
  const [user,setUser]=useState<User|null>(null),[loading,setLoading]=useState(true),[error,setError]=useState("");
  const [passwordChanged,setPasswordChanged]=useState(false);
  const serial=useRef(0),channel=useRef<BroadcastChannel|null>(null);
  const anonymous=useRef(false),pending=useRef(false);
  const refresh=useCallback(async()=>{
    const sequence=++serial.current;
    pending.current=true;
    try{const actor=await api<User>("/me");if(sequence===serial.current){anonymous.current=false;setUser(actor);setError("");setPasswordChanged(false);}return actor;}
    catch(e){if(sequence===serial.current){
      if(e instanceof ApiError && e.status===401){anonymous.current=true;setUser(null);setError("");}
      else {anonymous.current=false;setError(e instanceof Error?e.message:"Không tải được phiên.");}
    }return null;}
    finally{if(sequence===serial.current){pending.current=false;setLoading(false);}}
  },[]);
  const completePasswordChange=useCallback(()=>{
    serial.current++;
    pending.current=false;
    anonymous.current=true;
    setUser(null);
    setLoading(false);
    setError("");
    setPasswordChanged(true);
    channel.current?.postMessage("refresh");
  },[]);
  useEffect(()=>{
    const reload=()=>{if(!anonymous.current&&!pending.current) void refresh();};
    function switchAccount(){setUser(null);setLoading(true);void refresh();}
    channel.current=new BroadcastChannel("writepath-session");
    channel.current.onmessage=switchAccount;
    reload();window.addEventListener("focus",reload);window.addEventListener("writepath:expired",reload);
    return()=>{window.removeEventListener("focus",reload);window.removeEventListener("writepath:expired",reload);channel.current?.close();};
  },[refresh]);
  return <Context.Provider value={{user,loading,error,refresh,changed:()=>channel.current?.postMessage("refresh"),
    passwordChanged,completePasswordChange}}>{children}</Context.Provider>;
}
export const useSession=()=>useContext(Context);

