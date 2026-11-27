type Options = {method?:string; body?:unknown; headers?:Record<string,string>; signal?:AbortSignal};
export class ApiError extends Error {
  constructor(public status:number, message:string, public code:string,public fields?:Record<string,string>,public requestId?:string){super(message);}
}
export async function api<T>(path:string,options:Options={}):Promise<T>{
  const headers:Record<string,string>={Accept:"application/json",...options.headers};
  if(options.body!==undefined) headers["Content-Type"]="application/json";
  if(options.method && !["GET","HEAD"].includes(options.method)){
    headers["X-WritePath-Client"]="web";
    const csrf=document.cookie.match(/(?:^|;\s*)wp_csrf=([a-f0-9]{64})/)?.[1];
    if(csrf) headers["X-CSRF-Token"]=csrf;
  }
  let response:Response;
  try {response=await fetch("/api/v1"+path,{method:options.method,headers,credentials:"same-origin",cache:"no-store",signal:options.signal,body:options.body===undefined?undefined:JSON.stringify(options.body)});}
  catch(e){if(options.signal?.aborted)throw e;throw new ApiError(0,"Mất kết nối với máy chủ. Hãy kiểm tra mạng và thử lại.","NETWORK");}
  if(response.status===401 && path!=="/me" && !path.startsWith("/auth/")) window.dispatchEvent(new Event("writepath:expired"));
  const payload=await response.json().catch(()=>null);
  if(!response.ok || !payload || !("data" in payload)) throw new ApiError(response.status,payload?.error?.message||"Không nhận được phản hồi hợp lệ từ máy chủ.",payload?.error?.code||"INVALID_RESPONSE",payload?.error?.fields,payload?.requestId);
  return payload.data as T;
}

