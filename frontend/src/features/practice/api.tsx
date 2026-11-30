import { useEffect, useState } from 'react';
import { api } from '../../shared/api/client';

export type Question = {id:string;questionId:string;versionNo:number;title:string;topic:string;type:string;task:string;skills:string[];premium:boolean;accessible?:boolean};
export type QuestionDetail = Question & {prompt:string;source:string;imageUrl:string|null};
export type Version = {id:string;versionNo:number;createdAt:string;draftRevision:number};
export type Draft = {text:string;outline:string;revision:number;savedAt:string};
export type Attempt = {id:string;createdAt:string;mode:string;questionVersion:Question;versions:Version[];draft:Pick<Draft,'revision'|'savedAt'>;
  assessmentSession:{id:string;deadline:string;submittedAt:string|null;purpose:string}|null};
export type EditorData = Attempt & {questionVersion:QuestionDetail;draft:Draft;writable:boolean;serverTime:string;
  assessmentSession:(NonNullable<Attempt['assessmentSession']> & {essays:{id:string;questionVersion:{task:string}}[]})|null};
export type TestSession = {id:string;purpose:string;startedAt:string;deadline:string;submittedAt:string|null;essays:{id:string;questionVersion:Question;versions:Version[]}[]};
export type ProgressData = {targetBand:number;feedbackLanguage:string;practiceCount:number;questionCount:number;assessmentCount:number;versionCount:number;
  returned:number;singleCredits:number;courseCredits:number;examBands:{sessionId:string;startedAt:string;purpose:string;task1Title:string;task2Title:string;estimatedBand:number}[];
  points:{id:string;questionId:string;title:string;mode:string;task:string;source:string;scores:number[];createdAt:string}[];
  recommendations:{code:string;focus:string;evidence:string;title:string;next:{questionId:string;title:string;task:string}|null}[];
  repeatedIssues:{code:string;examples:{title:string;evidence:string}[]}[]};

export const errorMessage = (error:unknown) => error instanceof Error ? error.message : 'Không thể kết nối máy chủ.';
export async function allPages<T>(path:string) {
  const list:T[]=[];
  let cursor:string|null=null;
  do {
    const page:{items:T[];nextCursor:string|null}=await api(path+(cursor?(path.includes('?')?'&':'?')+'cursor='+encodeURIComponent(cursor):''));
    list.push(...page.items);
    cursor=page.nextCursor;
  } while(cursor);
  return list;
}
export function useResource<T>(key:string, load:(key:string)=>Promise<T>) {
  const [tick,setTick]=useState(0);
  const [result,setResult]=useState<{key:string;tick:number;value?:T;error?:string}>();
  useEffect(()=>{
    let live=true;
    load(key).then(value=>{if(live)setResult({key,tick,value});}, e=>{if(live)setResult({key,tick,error:errorMessage(e)});});
    return ()=>{live=false;};
  },[key,tick,load]);
  const current=result?.key===key && result.tick===tick ? result : undefined;
  return {value:current?.value,error:current?.error,reload:()=>setTick(n=>n+1)};
}
export function LoadState({error,reload}:{error?:string;reload:()=>void}) {
  return error ? <div className="notice warning" role="alert">{error} <button className="text-link" onClick={reload}>Thử lại</button></div> :
    <p role="status" className="muted">Đang tải…</p>;
}
