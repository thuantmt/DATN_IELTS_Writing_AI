import type {Role} from "../shared/domain/types";
export const homeFor=(role:Role)=>role==="admin"?"/admin":role==="teacher"?"/teacher":"/";
export function canOpen(path:string,role:Role){
  if(path==="/account" || path==="/notifications" || path==="/support" || path==="/practice" || path==="/courses")return true;
  if(/^\/admin(?:\/|$)/.test(path))return role==="admin";
  if(/^\/teacher(?:\/|$)/.test(path))return role==="teacher";
  return role==="learner" && (/^\/(?:checkout|orders|write)\/[^/]+$/.test(path)||["/","/group","/history","/account/orders","/progress","/assessment","/reviews"].includes(path));
}
export function afterLogin(raw:unknown,role:Role){
  if(typeof raw!=="string" || !/^\/(?!\/)/.test(raw)||raw.includes("\\")||/[\u0000-\u0020]/.test(raw))return homeFor(role);
  const path=raw.split(/[?#]/)[0];
  return canOpen(path,role)?raw:homeFor(role);
}

