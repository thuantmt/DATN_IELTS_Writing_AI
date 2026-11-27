import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Save, Send } from 'lucide-react';
import { api } from '../../shared/api/client';
import { Badge, Modal } from '../../shared/components/ui';
import { EvaluationPanel, FeedbackPanel } from '../feedback/FeedbackPanel';
import { EssayEditor } from './EssayEditor';
import { errorMessage, LoadState, useResource, type Draft, type EditorData, type Version } from './api';

const loadEssay=(id:string)=>api<EditorData>('/essays/'+encodeURIComponent(id));
type SaveState='idle'|'saving'|'error'|'conflict';

export default function Writer() {
  const {id=''}=useParams();
  const resource=useResource(id,loadEssay);
  return resource.value?<Editor key={id} essay={resource.value}/>:<LoadState {...resource}/>;
}

function Editor({essay}:{essay:EditorData}) {
  const q=essay.questionVersion;
  const [draft,setDraft]=useState(essay.draft);
  const [text,setText]=useState(draft.text),[outline,setOutline]=useState(draft.outline);
  const [versions,setVersions]=useState(essay.versions);
  const [outlineOpen,setOutlineOpen]=useState(Boolean(essay.draft.outline));
  const [selection,setSelection]=useState(''),[saveState,setSaveState]=useState<SaveState>('idle');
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
  const dirty=text!==draft.text || outline!==draft.outline;
  const editor=useRef<HTMLTextAreaElement>(null);
  const local=useRef({text,outline}),saved=useRef(draft);
  local.current={text,outline};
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
  useEffect(()=>{
    if (!dirty || locked || saveState!=='idle' || submitting) return;
    const timer=setTimeout(()=>{void save().catch(()=>{});},5000);
    return ()=>clearTimeout(timer);
  },[dirty,locked,text,outline,saveState,save,submitting]);
  useEffect(()=>{
    if (!dirty) return;
    function unload(e:BeforeUnloadEvent){e.preventDefault();e.returnValue='';}
    function navigation(e:MouseEvent){
      const link=(e.target as Element|null)?.closest('a[href]');
      if(link && !window.confirm('Bản nháp còn nội dung chưa lưu. Rời trang?')) {e.preventDefault();e.stopPropagation();}
    }
    window.addEventListener('beforeunload',unload);document.addEventListener('click',navigation,true);
    return ()=>{window.removeEventListener('beforeunload',unload);document.removeEventListener('click',navigation,true);};
  },[dirty]);
  async function fetchConflict() {
    try {setServerCopy((await loadEssay(essay.id)).draft);} catch(e){setError(errorMessage(e));}
  }
  function resolveConflict(keepLocal:boolean) {
    if(!serverCopy)return;
    saved.current=serverCopy;setDraft(serverCopy);setServerCopy(null);
    if(!keepLocal){setText(serverCopy.text);setOutline(serverCopy.outline);}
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
  const count=text.trim().split(/\s+/).filter(Boolean).length;
  const min=q.task==='Task 1'?150:250;
  const saveLabel=saveState==='saving'?'Đang lưu…':saveState==='conflict'?'Xung đột bản nháp':saveState==='error'?'Lưu chưa thành công':dirty?'Có thay đổi chưa lưu':'Đã lưu';
  return <>
    <div className="writer-top"><Link className="text-link muted" to="/practice"><ArrowLeft size={16}/> Kho đề</Link>
      <div className="inline"><Badge tone="neutral">{q.task}</Badge><span>{q.type}</span></div>
      <span className="save-state" role="status"><Check size={14}/>{saveLabel}</span></div>
    <div className="writer-title"><h1>{q.title}</h1><div className="inline">
      <Badge tone={essay.mode==='test'?'gold':'green'}>{essay.mode==='test'?'Kiểm tra độc lập':'Luyện có AI'}</Badge>
      {remaining!==null && !submitted && <span className="timer">{Math.floor(remaining/60)}:{String(remaining%60).padStart(2,'0')}</span>}
      {essay.assessmentSession && <Link to="/assessment">Hai phần kiểm tra</Link>}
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
    <div className="writing-layout"><div className="writing-main">
      <section className="card prompt-card"><div className="section-title"><h3>Đề bài</h3><small>Ít nhất {min} từ</small></div>
        <p>{q.prompt}</p>{q.imageUrl && <img src={q.imageUrl} alt={'Biểu đồ cho '+q.title} style={{maxWidth:'100%'}}/>}<small>{q.source}</small></section>
      <EssayEditor editorRef={editor} text={text} outline={outline} locked={locked || submitting} outlineOpen={outlineOpen} versionNumber={latest?.versionNo || 1}
        wordCount={count} minimumWords={min} onTextChange={setText} onOutlineChange={setOutline} onToggleOutline={()=>setOutlineOpen(b=>!b)} onSelectionChange={setSelection}/>
      <div className="writer-actions">
        {latest && essay.writable && essay.mode==='practice' && locked && <button className="button secondary" onClick={()=>setEditing(true)}>Sửa thành V{latest.versionNo+1}</button>}
        {!locked && <><button className="button secondary" disabled={!dirty || submitting || saveState==='conflict'} onClick={()=>void save().catch(()=>{})}><Save size={16}/> Lưu nháp</button>
          <button className="button" disabled={submitting || saveState==='conflict' || (!text.trim()&&!essay.assessmentSession) || (!dirty&&latest?.draftRevision===draft.revision&&!essay.assessmentSession)}
            onClick={()=>setConfirm(true)}><Send size={16}/>{essay.assessmentSession?'Nộp cả phiên kiểm tra':'Nộp bài'}</button></>}
      </div>
      {latest && <><EvaluationPanel key={latest.id} essayVersionId={latest.id}/><Link className="text-link" to="/reviews">Gửi phiên bản cho giảng viên</Link></>}
    </div><FeedbackPanel essayId={essay.id} revision={draft.revision} selectedText={selection} dirty={dirty} locked={(essay.mode==='test'&&!submitted) || (!essay.writable && !latest)}
      essayVersionId={locked?latest?.id:undefined}/></div>
    {confirm && <Modal title={essay.assessmentSession?'Chốt tất cả Task trong phiên?':'Chốt phiên bản bài viết?'} onClose={()=>{if(!submitting)setConfirm(false);}}>
      <p>{q.task} · {count} từ. Máy chủ sẽ lưu bản đã nộp để bạn có thể xem lại.</p>
      {essay.assessmentSession && <p>Các Task khác sẽ được chốt theo bản nháp đã lưu trên máy chủ.</p>}
      {count<min && <div className="notice warning">Bài chưa đạt số từ tối thiểu.</div>}
      <button className="button" onClick={submit} disabled={submitting}>{submitting?'Đang nộp…':'Chốt bản nộp'}</button>
    </Modal>}
  </>;
}