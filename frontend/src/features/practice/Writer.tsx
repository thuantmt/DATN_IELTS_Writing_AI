import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useBlocker, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Check, ChevronDown, MessageSquare, Save, Send } from 'lucide-react';
import { api } from '../../shared/api/client';
import { Badge, Modal } from '../../shared/components/ui';
import { EvaluationPanel, FeedbackPanel, type ChatPassage } from '../feedback/FeedbackPanel';
import { movePassage, sourcePassage, textareaText, type Passage } from './passage';
import { EssayEditor } from './EssayEditor';
import { SampleAnswer } from './SampleAnswer';
import { TaskOnePrompt } from './TaskOnePrompt';
import { errorMessage, LoadState, useResource, type Draft, type EditorData, type Version } from './api';

const loadEssay=(id:string)=>api<EditorData>('/essays/'+encodeURIComponent(id));
type SaveState='idle'|'saving'|'error'|'conflict';

export default function Writer() {
  const {id=''}=useParams();
  const resource=useResource(id,loadEssay);
  return resource.value?<Editor key={id} essay={resource.value}/>:<LoadState {...resource}/>;
}

function Editor({essay}:{essay:EditorData}) {
  const {state}=useLocation();
  const navigate=useNavigate();
  const q=essay.questionVersion;
  const [draft,setDraft]=useState(essay.draft);
  const [text,setText]=useState(draft.text),[outline,setOutline]=useState(draft.outline);
  const [versions,setVersions]=useState(essay.versions);
  const [outlineOpen,setOutlineOpen]=useState(Boolean(essay.draft.outline));
  const [selection,setSelection]=useState<Passage|null>(null),[saveState,setSaveState]=useState<SaveState>('idle');
  const [serverCopy,setServerCopy]=useState<Draft|null>(null);
  const [error,setError]=useState(''),[submitting,setSubmitting]=useState(false);
  const [confirm,setConfirm]=useState(false),[editing,setEditing]=useState(false);
  const [submitted,setSubmitted]=useState(Boolean(essay.assessmentSession?.submittedAt));
  const clock=useRef({now:Date.parse(essay.serverTime),anchor:performance.now()});
  const serverNow=()=>clock.current.now+performance.now()-clock.current.anchor;
  const [now,setNow]=useState(serverNow);
  const deadline=essay.assessmentSession?Date.parse(essay.assessmentSession.deadline):undefined;
  const remaining=deadline===undefined?null:Math.max(0,Math.ceil((deadline-now)/1000));
  const latest=versions[0];
  const locked=!essay.writable || submitted || remaining===0 || (!editing && latest?.draftRevision===draft.revision);
  const shownVersion=locked ? latest : undefined;
  const contextKey=shownVersion ? 'v:'+shownVersion.id : 'd:'+draft.revision;
  const showsSnapshot=text===draft.text && (!shownVersion || shownVersion.draftRevision===draft.revision);
  const dirty=text!==draft.text || outline!==draft.outline;
  const local=useRef({text,outline}),saved=useRef(draft);
  local.current={text,outline};
  const [switching,setSwitching]=useState(false);
  const blocker=useBlocker(({currentLocation,nextLocation})=>
    currentLocation.pathname!==nextLocation.pathname &&
    (local.current.text!==saved.current.text || local.current.outline!==saved.current.outline));
  useEffect(()=>{
    if(blocker.state!=='blocked')return;
    if(window.confirm('Bản nháp còn nội dung chưa lưu. Rời trang?')) blocker.proceed();
    else blocker.reset();
  },[blocker]);
  const editor=useRef<HTMLTextAreaElement>(null);
  const anchors=useRef(new Map<string, Passage>());
  const feedback=useRef<HTMLDetailsElement>(null);
  const [askRequest,setAskRequest]=useState(0);
  const [passageNotice,setPassageNotice]=useState('');
  const passageKey=({contextKey,range,quote}:ChatPassage)=>JSON.stringify([contextKey,range?.start,range?.end,quote]);
  function trackPassage(passage:ChatPassage) {
    const {range,quote}=passage;
    if (!range || range.contextKey!==contextKey || !showsSnapshot || text.slice(range.start,range.end)!==quote) return;
    const key=passageKey(passage);
    if (!anchors.current.has(key)) {
      anchors.current.set(key,{start:textareaText(text.slice(0,range.start)).length,
        end:textareaText(text.slice(0,range.end)).length,text:textareaText(quote)});
    }
  }
  function changeText(next:string, caret:number) {
    const previous=textareaText(text);
    for(const anchor of anchors.current.values()) movePassage(anchor,previous,next,caret);
    setSelection(null);setPassageNotice('');setText(next);
  }
  function returnToPassage(passage:ChatPassage) {
    const area=editor.current;
    if(!area)return;
    trackPassage(passage);
    const anchor=anchors.current.get(passageKey(passage));
    const first=text.indexOf(passage.quote);
    const legacyStart=!passage.range && passage.contextKey===contextKey && showsSnapshot && first>=0 &&
      text.indexOf(passage.quote,first+1)===-1 ? textareaText(text.slice(0,first)).length : -1;
    const start=anchor?.start ?? legacyStart;
    const quote=textareaText(passage.quote);
    if(start<0 || area.value.slice(start,start+quote.length)!==quote){
      const source=versions.find(v=>'v:'+v.id===passage.contextKey);
      const original=source ? 'bản nộp V'+source.versionNo :
        passage.contextKey.startsWith('d:') ? 'bản nháp '+passage.contextKey.slice(2) : 'bản nộp gốc';
      setPassageNotice(`Đoạn trích thuộc ${original}. Chưa xác định được vị trí trong bài hiện tại.`);return;
    }
    setPassageNotice('');
    if(window.matchMedia('(max-width: 900px)').matches && feedback.current)feedback.current.open=false;
    area.focus();area.setSelectionRange(start,start+quote.length);
    area.scrollIntoView({block:'nearest'});
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      area.getAnimations().find(animation=>animation.id==='passage-return')?.cancel();
      area.animate([
        {boxShadow:'inset 0 0 0 3px var(--cobalt)'},
        {boxShadow:getComputedStyle(area).boxShadow},
      ], {id:'passage-return',duration:450,easing:'ease-out'});
    }
  }
  const inflight=useRef<Promise<Draft>|null>(null);
  const key=useRef({revision:-1,value:''});
  const [endedMessage,setEndedMessage]=useState('');
  useEffect(()=>{
    if (remaining===null || submitted) return;
    const timer=setInterval(()=>setNow(serverNow()),1000);
    return ()=>clearInterval(timer);
  },[remaining===null,submitted]);
  useEffect(()=>{
    if (remaining!==0 || submitted) return;
    let alive=true;
    const refresh=()=>loadEssay(essay.id).then(e=>{
      if(!alive || !e.assessmentSession?.submittedAt) return;
      setVersions(e.versions);setSubmitted(true);setEndedMessage('Hết giờ. Máy chủ đã chốt nội dung lưu trước hạn.');
    }).catch(e=>{if(alive)setError(errorMessage(e));});
    void refresh();
    const timer=setInterval(refresh,5000);
    return ()=>{alive=false;clearInterval(timer);};
  },[remaining,submitted,essay.id]);

  const save=useCallback(async():Promise<Draft>=>{
    // A manual submit may arrive while autosave is in flight. Wait for that acknowledgement,
    // then compare against what is currently in the editor.
    while(inflight.current) await inflight.current;
    const values=local.current,base=saved.current;
    if(values.text===base.text && values.outline===base.outline) return base;
    setSaveState('saving');setError('');
    const request=api<Draft>('/essays/'+essay.id+'/draft',{method:'PATCH',body:{...values,expectedRevision:base.revision}})
      .then(next=>{saved.current=next;setDraft(next);setSaveState('idle');return next;})
      .catch((e:unknown)=>{
        if((e as {status?:number}).status===409) setSaveState('conflict'); else setSaveState('error');
        setError(errorMessage(e));throw e;
      }).finally(()=>{inflight.current=null;});
    inflight.current=request;
    return request;
  },[essay.id]);
  const mounted=useRef(false);
  useEffect(()=>{mounted.current=true;return ()=>{mounted.current=false;};},[]);
  async function switchTask(id:string) {
    setSwitching(true);
    try {
      await save();
      if(mounted.current) navigate('/write/'+id,{replace:true});
    } catch {
      // save() already exposes the error and keeps the local draft for retry.
    } finally {
      if(mounted.current)setSwitching(false);
    }
  }
  useEffect(()=>{
    if (!dirty || locked || saveState!=='idle' || submitting) return;
    const timer=setTimeout(()=>{void save().catch(()=>{});},5000);
    return ()=>clearTimeout(timer);
  },[dirty,locked,text,outline,saveState,save,submitting]);
  useEffect(()=>{
    if (!dirty) return;
    function unload(e:BeforeUnloadEvent){e.preventDefault();e.returnValue='';}
    window.addEventListener('beforeunload',unload);
    return ()=>window.removeEventListener('beforeunload',unload);
  },[dirty]);
  async function fetchConflict() {
    try {setServerCopy((await loadEssay(essay.id)).draft);} catch(e){setError(errorMessage(e));}
  }
  function resolveConflict(keepLocal:boolean) {
    if(!serverCopy)return;
    saved.current=serverCopy;setDraft(serverCopy);setServerCopy(null);
    if(!keepLocal){for(const anchor of anchors.current.values())anchor.start=-1;setSelection(null);setText(serverCopy.text);setOutline(serverCopy.outline);}
    setSaveState('idle');setError('');
  }
  async function submit(){
    if(submitting || saveState==='conflict')return;
    setSubmitting(true);setError('');
    try{
      const current=await save();
      if(essay.assessmentSession) {
        await api('/assessment-sessions/'+essay.assessmentSession.id+'/submit',{method:'POST',body:{}});
        setSubmitted(true);setVersions((await loadEssay(essay.id)).versions);
      } else {
        if(key.current.revision!==current.revision) key.current={revision:current.revision,value:crypto.randomUUID()};
        const v=await api<Version>('/essays/'+essay.id+'/versions',{method:'POST',headers:{'Idempotency-Key':key.current.value},
          body:{draftRevision:current.revision,parentVersionId:latest?.id}});
        setVersions(rows=>[v,...rows.filter(row=>row.id!==v.id)]);setEditing(false);
      }
    } catch(e){setError(errorMessage(e));} finally{setConfirm(false);setSubmitting(false);}
  }
  const count=text.match(/\S+/gu)?.length ?? 0;
  const min=q.task==='Task 1'?150:250;
  const saveLabel=saveState==='saving'?'Đang lưu…':saveState==='conflict'?'Xung đột bản nháp':saveState==='error'?'Lưu chưa thành công':dirty?'Có thay đổi chưa lưu':'Đã lưu';
  return <>
    <div className="writer-top"><Link className="text-link muted" to={state?.catalogPath || "/practice"} onClick={e=>{
      if(state?.catalogPath && e.button===0 && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey){
        e.preventDefault();navigate(-1);
      }
    }}><ArrowLeft size={16}/> Kho đề</Link>
      <div className="inline"><Badge tone="neutral">{q.task}</Badge><span>{q.type}</span></div>
      <span className="save-state" role="status"><Check size={14}/>{saveLabel}</span></div>
    <div className="writer-title"><h1>{q.title}</h1><div className="inline">
      <Badge tone={essay.mode==='test'?'gold':'green'}>{essay.mode==='test'?'Kiểm tra độc lập':'Luyện có AI'}</Badge>
      {remaining!==null && !submitted && <span className="timer">{Math.floor(remaining/60)}:{String(remaining%60).padStart(2,'0')}</span>}
      {essay.assessmentSession && essay.assessmentSession.essays.length>1 &&
        <nav className="exam-task-switch" aria-label="Chuyển phần thi">
          {essay.assessmentSession.essays.map(part=><button key={part.id}
            aria-current={part.id===essay.id?'page':undefined}
            disabled={part.id===essay.id || switching || submitting || saveState==='conflict'}
            onClick={()=>void switchTask(part.id)}>{part.questionVersion.task}</button>)}
        </nav>}
    </div></div>
    {endedMessage && <p role="status">{endedMessage}</p>}
    {error && <div className="notice warning" role="alert">{error}
      {saveState==='error' && !locked && <button onClick={()=>void save().catch(()=>{})}>Thử lưu lại</button>}
      {saveState==='conflict' && !locked && <button onClick={fetchConflict}>Đối chiếu bản máy chủ</button>}
    </div>}
    {serverCopy && <Modal title={'Bản trên máy chủ · revision '+serverCopy.revision} onClose={()=>setServerCopy(null)}>
      <h3>Dàn ý</h3><p className="essay-text">{serverCopy.outline}</p><h3>Bài viết</h3><p className="essay-text">{serverCopy.text}</p>
      <button className="button secondary" onClick={()=>resolveConflict(false)}>Dùng bản máy chủ</button>{' '}
      <button className="button" onClick={()=>resolveConflict(true)}>Giữ nội dung của tôi để lưu tiếp</button>
    </Modal>}
    <div className={q.task==='Task 1'?'writing-layout task-one-layout':'writing-layout'}><div className="writing-reference">
      {q.task==='Task 1' ? <TaskOnePrompt question={q} practice={essay.mode==='practice'} editor={editor}/> :
      <details className="card reference-card" open={!window.matchMedia('(max-width: 900px)').matches}>
        <summary><BookOpen size={18}/>Đề bài <small>Ít nhất {min} từ</small><ChevronDown size={16}/></summary>
        <div className="reference-prompt"><p>{q.prompt}</p>{q.imageUrl && <img src={q.imageUrl} alt={'Hình minh họa cho '+q.title}/>}<small>{q.source}</small>
          {essay.mode==='practice' && <SampleAnswer versionId={q.id}/>}
        </div>
      </details>}
      <details ref={feedback} className="card reference-card" open={q.task!=='Task 1' && !window.matchMedia('(max-width: 900px)').matches}>
        <summary><MessageSquare size={18}/>Phản hồi AI<ChevronDown size={16}/></summary>
        <FeedbackPanel essayId={essay.id} revision={draft.revision} askRequest={askRequest}
          selection={selection && showsSnapshot ? sourcePassage(text,selection) : undefined} dirty={dirty}
          onTrack={trackPassage}
          onReturn={returnToPassage} locked={(essay.mode==='test'&&!submitted) || (!essay.writable && !latest)}
          essayVersionId={shownVersion?.id}/>
        {passageNotice && <p className="passage-notice" role="status">{passageNotice}</p>}
      </details>
    </div><div className="writing-main">
      <EssayEditor editorRef={editor} text={text} outline={outline} locked={locked || submitting || switching} outlineOpen={outlineOpen} versionNumber={latest?.versionNo || 1}
        onAsk={selection && !(essay.mode==='test'&&!submitted) && (essay.writable || latest) ? ()=>{
          setAskRequest(n=>n+1);
          if(feedback.current){feedback.current.open=true;feedback.current.querySelector('summary')?.focus();}
        } : undefined}
        wordCount={count} minimumWords={min} onTextChange={changeText} onOutlineChange={setOutline} onToggleOutline={()=>setOutlineOpen(b=>!b)} onSelectionChange={setSelection}/>
      <div className="writer-actions">
        {latest && essay.writable && essay.mode==='practice' && locked && <button className="button secondary" onClick={()=>setEditing(true)}>Sửa thành V{latest.versionNo+1}</button>}
        {!locked && <><button className="button secondary" disabled={!dirty || submitting || saveState==='conflict'} onClick={()=>void save().catch(()=>{})}><Save size={16}/> Lưu nháp</button>
          <button className="button" disabled={submitting || switching || saveState==='conflict' || (!text.trim()&&!essay.assessmentSession) || (!dirty&&latest?.draftRevision===draft.revision&&!essay.assessmentSession)}
            onClick={()=>setConfirm(true)}><Send size={16}/>{essay.assessmentSession?'Nộp cả phiên kiểm tra':'Nộp bài'}</button></>}
      </div>
      {latest && <><EvaluationPanel version={latest}/><Link className="text-link" to="/reviews">Gửi phiên bản cho giảng viên</Link></>}
    </div></div>
    {confirm && <Modal title={essay.assessmentSession?'Chốt tất cả Task trong phiên?':'Chốt phiên bản bài viết?'} onClose={()=>{if(!submitting)setConfirm(false);}}>
      <p>{q.task} · {count} từ. Máy chủ sẽ lưu bản đã nộp để bạn có thể xem lại.</p>
      {essay.assessmentSession && <p>Các Task khác sẽ được chốt theo bản nháp đã lưu trên máy chủ.</p>}
      {count<min && <div className="notice warning">Bài chưa đạt số từ tối thiểu.</div>}
      <button className="button" onClick={submit} disabled={submitting}>{submitting?'Đang nộp…':'Chốt bản nộp'}</button>
    </Modal>}
  </>;
}
