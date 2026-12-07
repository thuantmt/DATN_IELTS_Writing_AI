import { useEffect, useMemo, useState } from 'react';
import { diffWordsWithSpace } from 'diff';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, LockKeyhole, Target } from 'lucide-react';
import { api } from '../../shared/api/client';
import { ResultsCard, WeeklyProgressCard } from './ProgressOverview';
import { useSession } from '../../shared/api/session';
import { Heading, Badge, Modal, Empty, DateLabel, SectionTitle } from '../../shared/components/ui';
import { EvaluationPanel, FeedbackPanel, type ChatPassage } from '../feedback/FeedbackPanel';
import { locateEvidence, SubmittedEssay, type EvidenceAnchor } from '../feedback/EvidencePassage';
import { allPages, errorMessage, LoadState, useResource, type AssessmentTaskStatus, type Attempt, type Version, type TestSession, type ProgressData } from '../practice/api';

const loadAttempts=()=>allPages<Attempt>('/essays');
type ReviewVersion=Version & {text:string;issues:{code:string;evidence:string;suggestion:string}[]|null};
const loadVersions=(id:string)=>api<ReviewVersion[]>('/essays/'+id+'/versions');
const loadSessions=()=>api<TestSession[]>('/assessment-sessions');
const loadProgress=()=>api<ProgressData>('/me/progress');
export function History(){
  const {user}=useSession();
  const {value:attempts,...loading}=useResource(user?.id||'',loadAttempts);
  const [params,setParams]=useSearchParams();
  const essayId=params.get('essay');
  const versionId=params.get('version');
  if(!attempts)return <LoadState {...loading}/>;
  const essay=attempts.find(attempt=>attempt.id===essayId && attempt.versions.some(version=>version.id===versionId));
  function selectVersion(attemptId?:string, submittedVersionId?:string) {
    const next=new URLSearchParams(params);
    if(attemptId && submittedVersionId){
      next.set('essay',attemptId);
      next.set('version',submittedVersionId);
    } else {
      next.delete('essay');
      next.delete('version');
    }
    setParams(next,{replace:true});
  }
  return <>
    <Heading eyebrow="NHẬT KÝ VIẾT" title="Bản nháp và bài đã nộp" description="Bản nháp có thể sửa. Bản đã nộp được giữ nguyên để bạn nhìn lại."/>
    <SectionTitle title="Các lần làm bài"/>
    {!attempts.length && <Empty title="Chưa có bài viết" description="Chọn đề trong kho đề để bắt đầu." action={<Link className="button" to="/practice">Mở kho đề</Link>}/>}
    <div className="history-drafts">{attempts.map(e=><Link className="card draft-card" key={e.id} to={'/write/'+e.id}>
      <Badge tone="neutral">{e.questionVersion.task} · {e.mode==='test'?'Kiểm tra':'Tự luyện'}</Badge>
      <h3>{e.questionVersion.title}</h3><small>Tạo lúc {new Date(e.createdAt).toLocaleString('vi-VN')}</small>
      <span className="text-link">{e.assessmentSession?.submittedAt?'Xem bài':'Tiếp tục viết'} <ArrowRight size={15}/></span>
    </Link>)}</div>
    <SectionTitle title="Các phiên bản đã nộp"/>
    {!attempts.some(e=>e.versions.length) ? <Empty title="Chưa có bài đã nộp" description="Những phiên bản bạn hoàn thành sẽ xuất hiện tại đây."/> :
    <div className="card table-scroll"><table><thead><tr><th>Bài viết</th><th>Phiên bản</th><th>Ngày nộp</th><th/></tr></thead><tbody>
      {attempts.flatMap(e=>e.versions.map(v=><tr key={v.id}><td>{e.questionVersion.title}</td><td>V{v.versionNo}</td><td><DateLabel date={v.createdAt}/></td>
        <td><button className="text-link" onClick={()=>selectVersion(e.id,v.id)}>Xem bài</button></td></tr>))}
    </tbody></table></div>}
    {essay && versionId ? <VersionView key={versionId} essay={essay} versionId={versionId} close={()=>selectVersion()}/> :
      (essayId || versionId) && <Modal title="Phiên bản bài viết" onClose={()=>selectVersion()}>
        <p role="alert">Không tìm thấy phiên bản bài viết.</p>
      </Modal>}
  </>;
}

function VersionView({essay,versionId,close}:{essay:Attempt;versionId:string;close:()=>void}){
  const {value:versions,...loading}=useResource(essay.id,loadVersions);
  const [compare,setCompare]=useState(false);
  const [highlight,setHighlight]=useState<EvidenceAnchor>();
  const [passageNotice,setPassageNotice]=useState('');
  const selected=versions?.find(v=>v.id===versionId),previous=versions?.find(v=>v.versionNo===(selected?.versionNo||0)-1);
  const diff=useMemo(()=>compare && selected && previous?diffWordsWithSpace(previous.text,selected.text,{timeout:150}):null,[compare,selected,previous]);
  const changedIssues=compare && previous?.issues && selected?.issues
    ?previous.issues.filter(old=>!selected.issues?.some(issue=>issue.code===old.code)):null;
  function openPassage(anchor:EvidenceAnchor) {
    setCompare(false);setPassageNotice('');setHighlight({...anchor});
  }
  function returnToChatPassage({contextKey,quote,range}:ChatPassage) {
    const sourceVersion=versions?.find(v=>'v:'+v.id===contextKey);
    if (sourceVersion && sourceVersion.id===selected?.id && (!range || range.contextKey===contextKey)) {
      const anchor=locateEvidence({evidence:quote,evidenceAnchor:range ? {...range,versionId:sourceVersion.id} : undefined},sourceVersion.id,sourceVersion.text);
      if (anchor) {openPassage(anchor);return;}
    }
    const original=sourceVersion ? 'bản nộp V'+sourceVersion.versionNo :
      contextKey.startsWith('d:') ? 'bản nháp '+contextKey.slice(2) : 'bản nộp gốc';
    setPassageNotice(`Đoạn trích thuộc ${original}. Chưa xác định được vị trí trong bài hiện tại.`);
  }
  return <Modal title={essay.questionVersion.title} onClose={close}>{!selected?
    versions?<p role="alert">Không tìm thấy phiên bản bài viết.</p>:<LoadState {...loading}/>:<>
    {previous && <button className="button secondary" onClick={()=>{setHighlight(undefined);setCompare(v=>!v);}}>{compare?'Ẩn bản trước':'So sánh với V'+previous.versionNo}</button>}
    <div className={compare?'compare-grid':''}>{compare && previous && <div><h3>V{previous.versionNo}</h3><p className="essay-text">{diff?diff.map((w,i)=>w.added?null:w.removed?<del key={i}>{w.value}</del>:w.value):previous.text}</p></div>}
      <div><h3>V{selected.versionNo}</h3>{diff ? <p className="essay-text">{diff.map((w,i)=>w.removed?null:w.added?<mark key={i}>{w.value}</mark>:w.value)}</p> :
        <SubmittedEssay text={selected.text} highlight={highlight}/>}</div></div>
    {changedIssues && changedIssues.length>0 && <div><h3>Mã lỗi AI không còn ghi nhận ở bản sau</h3>{changedIssues.map((issue,i)=><p key={i}>{issue.code} · Dẫn chứng bản trước: “{issue.evidence}”</p>)}</div>}
    <EvaluationPanel version={selected} onEvidence={openPassage}/>
    <FeedbackPanel essayId={essay.id} essayVersionId={selected.id} revision={selected.draftRevision}
      onReturn={returnToChatPassage} locked={essay.mode==='test' && !essay.assessmentSession?.submittedAt}/>
    {passageNotice && <p role="status">{passageNotice}</p>}
  </>}</Modal>;
}

export function Assessment(){
  const {user}=useSession(),navigate=useNavigate();
  const {value:sessions,...loading}=useResource(user?.id||'',loadSessions);
  const [purpose,setPurpose]=useState('entry'),[tasks,setTasks]=useState('both'),[busy,setBusy]=useState(false),[error,setError]=useState('');
  async function start(){
    setBusy(true);setError('');
    try{const session=await api<TestSession>('/assessment-sessions',{method:'POST',body:{purpose,tasks:tasks==='both'?['Task 1','Task 2']:[tasks]}});
      const first=session.essays.find(e=>e.questionVersion.task===(tasks==='both'?'Task 1':tasks));
      if(!first)throw new Error('Không tìm thấy phần thi đã chọn trong phiên.');
      navigate('/write/'+first.id);}catch(e){setError(errorMessage(e));setBusy(false);}
  }
  return <><Heading eyebrow="ĐÁNH GIÁ ĐỘC LẬP" title="Kiểm tra trình độ viết" description="Làm bài không có trợ giúp AI. Nhận phản hồi sau khi hoàn thành."/>
    <div className="assessment-hero"><span className="big-round"><Target size={36}/></span><h2>Hồ sơ kiểm tra của bạn</h2>
      <p>Task 1 và Task 2 dùng chung 60 phút. Bạn có thể chuyển giữa hai phần. Khi hết giờ, máy chủ chốt bản đã lưu.</p></div>
    <div className="card"><label className="field">Loại kiểm tra<select value={purpose} onChange={e=>setPurpose(e.target.value)}><option value="entry">Đầu vào</option><option value="periodic">Định kỳ trên đề mới</option></select></label>
      <label className="field">Phần thi<select value={tasks} onChange={e=>setTasks(e.target.value)}><option value="both">Hai Task · 60 phút</option><option>Task 1</option><option>Task 2</option></select></label>
      <button className="button" disabled={busy} onClick={start}>{busy?'Đang mở phiên…':'Bắt đầu lần kiểm tra mới'}</button>{error && <p role="alert">{error}</p>}</div>
    <div className="notice"><LockKeyhole size={18}/>Hội thoại và góp ý bị khóa trong phiên kiểm tra chưa nộp.</div>
    <SectionTitle title="Các phiên của bạn"/>{!sessions?<LoadState {...loading}/>:sessions.length?
      sessions.map(s=><div className="card" key={s.id}><h3>{s.purpose==='entry'?'Đầu vào':s.purpose==='weekly'?'Kiểm tra tuần':'Định kỳ'} · {new Date(s.startedAt).toLocaleString('vi-VN')}</h3>
        <p>{s.submittedAt?'Đã chốt phiên':'Hạn nộp '+new Date(s.deadline).toLocaleString('vi-VN')}</p><div className="inline">
        {s.essays.map(e=><Link className="text-link" key={e.id} to={'/write/'+e.id}>{e.questionVersion.task} · {e.questionVersion.title}</Link>)}</div></div>):
      <Empty title="Chưa có phiên kiểm tra" description="Chọn loại kiểm tra và phần thi ở trên."/>}
    </>;
}

export function Progress(){
  const {user}=useSession();
  const {value,error,reload,loading}=useResource(user?.id||'',loadProgress,true);
  const pending=value?.assessmentEvaluations.some(assessment=>assessment.tasks.some(task=>task.status==='queued' || task.status==='processing'));
  useEffect(()=>{
    if (!pending || loading || error) return;
    const timer=window.setTimeout(reload,3000);
    return ()=>window.clearTimeout(timer);
  },[pending,loading,error,reload]);
  return value?<ProgressBody key={user?.id} data={value} refresh={reload} refreshing={loading} refreshError={error}/>:
    <LoadState error={error} reload={reload}/>;
}
const assessmentTaskLabels: Record<AssessmentTaskStatus,string> = {
  empty:'Chưa có bản nộp',short:'Bài quá ngắn để chấm',missing_source:'Đề thiếu hình hoặc dữ liệu đối chiếu',
  unavailable:'AI chưa sẵn sàng',waiting:'Chưa gửi chấm',queued:'Đang chờ chấm',processing:'Đang chấm',
  scored:'Đã có điểm AI',failed:'Chấm AI gặp lỗi',
};
function ProgressBody({data,refresh,refreshing,refreshError}:{data:ProgressData;refresh:()=>void;refreshing:boolean;refreshError?:string}){
  const [target,setTarget]=useState(data.targetBand),[language,setLanguage]=useState(data.feedbackLanguage);
  const [savedTarget,setSavedTarget]=useState(data.targetBand);
  const [status,setStatus]=useState(''),[busy,setBusy]=useState(false);
  const [filters,setFilters]=useState(()=>{
    const latest=data.points.reduce<ProgressData['points'][number] | undefined>(
      (recent,point)=>!recent || Date.parse(point.createdAt)>Date.parse(recent.createdAt) ? point : recent, undefined);
    return {task:latest?.task ?? 'Task 2',mode:latest?.mode ?? 'test',source:latest?.source ?? 'AI'};
  });
  const {task,mode,source}=filters;
  const submissions=data.submissions.filter(submission=>submission.task===task&&submission.mode===mode);
  const filteredPoints=data.points.filter(point=>point.task===task && point.mode===mode && point.source===source);
  const points=new Map(filteredPoints.map(point=>[point.id,point]));
  const scoreLabel=source==='AI'?'Điểm AI':'Điểm giảng viên';
  const bands=new Map(data.examBands.map(band=>[band.sessionId,band.estimatedBand]));
  async function save(){
    setBusy(true);setStatus('');
    try{await api('/me/preferences',{method:'PATCH',body:{targetBand:target,feedbackLanguage:language}});setSavedTarget(target);setStatus('Đã lưu mục tiêu và ngôn ngữ.');}
    catch(e){setStatus(errorMessage(e));}finally{setBusy(false);}
  }
  return <div className="progress-page">
    <header className="progress-intro">
      <h1>Tiến độ luyện viết IELTS</h1>
      <p>Theo dõi điểm từng tiêu chí và số bài tuần đã nộp.</p>
    </header>
    <div className="progress-overview progress-grid">
      <ResultsCard points={filteredPoints} task={task} goal={savedTarget}>
        <label>Task<select aria-label="Task" value={task} onChange={e=>setFilters({...filters,task:e.target.value})}><option>Task 1</option><option>Task 2</option></select></label>
        <label>Chế độ<select aria-label="Chế độ" value={mode} onChange={e=>setFilters({...filters,mode:e.target.value})}><option value="test">Kiểm tra độc lập</option><option value="practice">Tự luyện</option><option value="weekly">Kiểm tra tuần</option></select></label>
        <label>Nguồn điểm<select aria-label="Nguồn điểm" value={source} onChange={e=>setFilters({...filters,source:e.target.value})}><option>AI</option><option>Giảng viên</option></select></label>
      </ResultsCard>
      <WeeklyProgressCard/>
    </div>
    <div className="progress-grid">
      <section className="card">
      <h2 className="progress-heading"><Target size={20} aria-hidden="true"/>Mục tiêu luyện viết</h2>
      <label className="field">Band mục tiêu<select value={target} onChange={e=>setTarget(Number(e.target.value))}>
      {Array.from({length:19},(_,n)=>n/2).map(n=><option key={n} value={n}>{n.toFixed(1)}</option>)}</select></label>
      <label className="field">Ngôn ngữ phản hồi<select value={language} onChange={e=>setLanguage(e.target.value)}><option value="vi">Tiếng Việt</option><option value="en">English</option></select></label>
      <button className="button" disabled={busy} onClick={save}>Lưu mục tiêu</button>
      <p className="progress-save-status" role="status">{status}</p>
      </section>
      <section className="card">
        <h2 className="progress-heading">Thống kê bài luyện viết</h2>
        <dl className="progress-metrics">
          {[
            ['Đề đã làm',data.questionCount],
            ['Lần tự luyện đã nộp',data.practiceCount],
            ['Phiên kiểm tra đã có bài nộp',data.assessmentCount],
            ['Bài giảng viên đã trả',data.returned],
          ].map(([label,n])=><div key={label}><dt>{label}</dt><dd>{n}</dd></div>)}
        </dl>
      </section>
    </div>
    <section className="card">
      <h2 className="progress-heading" id="criterion-results">Tiến bộ theo từng tiêu chí</h2>
      {!submissions.length?<p className="progress-message">Chưa có bản nộp phù hợp.</p>:
        <div className="table-scroll" role="region" aria-labelledby="criterion-results" tabIndex={0}><table>
          <thead><tr><th scope="col">Bài</th>{[task==='Task 1'?'TA':'TR','CC','LR','GRA'].map(criterion=><th scope="col" key={criterion}>{criterion}</th>)}</tr></thead>
          <tbody>{submissions.map(submission=>{
            const point=points.get(submission.essayId);
            return <tr key={submission.essayId}>
              <td>
                <strong>{submission.title}</strong>
                <small>Bản nộp mới nhất V{submission.latestSubmittedVersion.versionNo}</small>
                {point && <>
                  <small>{scoreLabel} V{point.versionNo} · Nộp ngày <DateLabel date={point.createdAt}/></small>
                  <Link className="text-link" to={'/history?'+new URLSearchParams({essay:submission.essayId,version:point.versionId})}>
                    Xem bản V{point.versionNo}
                  </Link>
                </>}
              </td>
              {point?point.scores.map((score,index)=><td key={index}>{score.toFixed(1)}</td>):<td colSpan={4}>Chưa có điểm</td>}
            </tr>;
          })}</tbody>
        </table></div>}
      <small className="progress-table-note">{source==='AI'?'Band AI ước lượng':'Điểm giảng viên đã công bố'}</small>
    </section>
    <section className="card">
      <div className="progress-section-header">
        <h2 className="progress-heading">Kết quả phiên kiểm tra hai Task</h2>
        {data.assessmentEvaluations.length>0 &&
          <button className="text-link" onClick={refresh} disabled={refreshing}>Cập nhật kết quả</button>}
      </div>
      {refreshError && <p role="alert">{refreshError}</p>}
      <div className="exam-results">{data.assessmentEvaluations.length ? data.assessmentEvaluations.map(exam=>{
      const band=bands.get(exam.sessionId);
      return <article className="exam-result" key={exam.sessionId}>
        <div>
          <h3>{exam.purpose === 'entry' ? 'Kiểm tra đầu vào' : 'Kiểm tra định kỳ'} · <DateLabel date={exam.startedAt}/></h3>
          {exam.tasks.map(task=><div key={task.essayId}>
            <p><strong>{task.task}</strong> · {task.title} · {assessmentTaskLabels[task.status]}</p>
            {task.versionId && <Link className="text-link" to={'/history?'+new URLSearchParams({essay:task.essayId,version:task.versionId})}>
              Xem bản nộp {task.task}
            </Link>}
          </div>)}
        </div>
        {band!==undefined && <div className="exam-band">Band Writing ước lượng (AI)<strong>{band.toFixed(1)}</strong></div>}
      </article>;
      }) : <p className="progress-message">Chưa có phiên kiểm tra hai Task đã nộp.</p>}</div>
    </section>
    <section className="card">
      <h2 className="progress-heading">Lỗi lặp trên các đề khác nhau</h2>
      {!data.repeatedIssues.length
        ? <p className="progress-message">Chưa đủ dẫn chứng trên ít nhất hai đề khác nhau.</p>
        : data.repeatedIssues.map(issue=><article className="progress-issue" key={issue.code}>
          <h3>{issue.code}</h3>
          {issue.examples.map(e=><p key={e.title}>{e.title} · “{e.evidence}”</p>)}
        </article>)}
    </section>
  </div>;
}
