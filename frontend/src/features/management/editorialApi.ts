import {useEffect,useState} from "react";
import {api} from "../../shared/api/client";

export const errorText=(e:unknown)=>e instanceof Error?e.message:"Không nhận được phản hồi từ máy chủ.";
export function useEditorialResource<T>(path:string){
  const [data,setData]=useState<T|null>(null),[error,setError]=useState(""),[busy,setBusy]=useState(false),[tick,setTick]=useState(0);
  useEffect(()=>{const controller=new AbortController();setError("");
    api<T>(path,{signal:controller.signal}).then(v=>{if(!controller.signal.aborted)setData(v);}).catch(e=>{if(!controller.signal.aborted)setError(errorText(e));});
    return ()=>controller.abort();
  },[path,tick]);
  async function act(fn:()=>Promise<unknown>,after?:()=>void){
    setBusy(true);setError("");
    try{await fn();setTick(t=>t+1);after?.();}
    catch(e){setError(errorText(e));}finally{setBusy(false);}
  }
  return {data,error,busy,act,refresh:()=>setTick(t=>t+1)};
}
export type Term={id:string;kind:string;code:string;label:string;active:boolean};

