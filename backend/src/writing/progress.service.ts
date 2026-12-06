import { BadRequestException, Injectable } from '@nestjs/common';
import { checkGradingSource, configured } from '../ai/provider';
import { PrismaService } from '../prisma.service';
import { gradingLength } from './word-count';

type Scores = {criteria: Array<{criterion:string;score:number}>};
type Explanation = {priorities: Array<{code:string;evidence:string;suggestion:string}>};
type AssessmentTaskStatus = 'empty' | 'short' | 'missing_source' | 'unavailable' | 'waiting' | 'queued' | 'processing' | 'scored' | 'failed';
type AssessmentTask = {essayId:string; task:string; title:string; versionId:string|null; status:AssessmentTaskStatus};

function roundToHalfBand(score: number) {
  return Math.round(score * 2) / 2;
}

@Injectable()
export class ProgressService {
  constructor(private readonly db:PrismaService) {}
  async update(learnerId:string, input:Record<string,unknown>) {
    const {targetBand,feedbackLanguage} = input;
    if (typeof targetBand!=='number' || targetBand<0 || targetBand>9 || !Number.isInteger(2*targetBand) ||
        (feedbackLanguage!==undefined && feedbackLanguage!=='vi' && feedbackLanguage!=='en')) throw new BadRequestException('Band mục tiêu hoặc ngôn ngữ không hợp lệ.');
    const data={targetBand,...(typeof feedbackLanguage==='string'?{feedbackLanguage}:{})};
    return this.db.learnerPreference.upsert({where:{learnerId},create:{learnerId,...data},update:data});
  }
  async read(learnerId:string) {
    const [preference,essays,credits,returned]=await Promise.all([
      this.db.learnerPreference.findUnique({where:{learnerId}}),
      this.db.essay.findMany({where:{learnerId}, orderBy:{createdAt:'desc'},select:{id:true,mode:true,assessmentSessionId:true,assessmentSession:{select:{purpose:true,startedAt:true,submittedAt:true}},questionVersion:{select:{questionId:true,title:true,task:true}},
        versions:{orderBy:{versionNo:'desc'},select:{id:true,versionNo:true,createdAt:true,
          aiJobs:{where:{kind:'evaluation'},orderBy:{createdAt:'desc'},select:{status:true,scoring:true,explanation:true}},
          reviewRequests:{where:{status:'returned'},select:{evaluation:{select:{scores:true}}}}}}}}),
      this.db.creditGrant.findMany({where:{learnerId,OR:[{expiresAt:null},{expiresAt:{gt:new Date()}}]},select:{kind:true,remaining:true}}),
      this.db.reviewRequest.count({where:{learnerId,status:'returned'}}),
    ]);
    const occurrences=new Map<string,Map<string,{title:string;evidence:string;suggestion:string;task:string}>>();
    type EssayContext = {questionId:string; title:string; mode:string; task:string};
    const points:Array<EssayContext & {id:string; versionId:string; versionNo:number; source:string; scores:number[]; createdAt:Date}>=[];
    const submissions:Array<EssayContext & {essayId:string; latestSubmittedVersion:{id:string; versionNo:number}}>=[];
    type TaskResult = {title:string; band:number};
    type Exam = {startedAt:Date; purpose:string; task1?:TaskResult; task2?:TaskResult};
    const exams=new Map<string,Exam>();
    const assessments=new Map<string,{sessionId:string; startedAt:Date; purpose:string; tasks:AssessmentTask[]}>();
    for (const essay of essays) {
      const latestSubmitted = essay.versions[0];
      const q=essay.questionVersion;
      const session=essay.assessmentSession;
      if (essay.assessmentSessionId && session?.submittedAt && essay.mode==='test' && (session.purpose==='entry' || session.purpose==='periodic')) {
        const assessment=assessments.get(essay.assessmentSessionId) ?? {
          sessionId:essay.assessmentSessionId, startedAt:session.startedAt, purpose:session.purpose, tasks:[],
        };
        const job=latestSubmitted?.aiJobs[0];
        let status: AssessmentTaskStatus='empty';
        if (latestSubmitted) {
          if (!job) status='waiting';
          else if (job.scoring) status='scored';
          else if (job.status==='queued' || job.status==='processing') status=job.status;
          else status='failed';
        }
        assessment.tasks.push({essayId:essay.id, task:q.task, title:q.title, versionId:latestSubmitted?.id ?? null, status});
        assessments.set(assessment.sessionId,assessment);
      }
      if (!latestSubmitted) continue;
      const context={questionId:q.questionId,title:q.title,mode:essay.assessmentSession?.purpose==='weekly'?'weekly':essay.mode,task:q.task};
      submissions.push({...context, essayId:essay.id, latestSubmittedVersion:{id:latestSubmitted.id, versionNo:latestSubmitted.versionNo}});
      const aiVersion = essay.versions.find(version => version.aiJobs.some(job => job.scoring));
      const scored = aiVersion?.aiJobs.find(job => job.scoring);
      if (aiVersion && scored) {
        const data=scored.scoring as unknown as Scores;
        const scores=[q.task==='Task 1'?'TA':'TR','CC','LR','GRA'].map(c=>data.criteria?.find(x=>x.criterion===c)?.score);
        if (scores.every((n):n is number=>typeof n==='number' && Number.isFinite(n))) {
          points.push({...context, id:essay.id, versionId:aiVersion.id, versionNo:aiVersion.versionNo,
            createdAt:aiVersion.createdAt, source:'AI', scores});
          if (essay.assessmentSessionId && essay.mode === 'test' && (session?.purpose === 'entry' || session?.purpose === 'periodic')) {
            const exam: Exam = exams.get(essay.assessmentSessionId) ?? {...session};
            const average = scores.reduce((sum, score) => sum + score, 0) / scores.length;
            exam[q.task === 'Task 1' ? 'task1' : 'task2'] = {title:q.title, band:roundToHalfBand(average)};
            exams.set(essay.assessmentSessionId,exam);
          }
        }
        const explanation=scored.explanation as unknown as Explanation|null;
        for(const issue of explanation?.priorities ?? []) {
          const modeLabel=context.mode==='weekly'?'Kiểm tra tuần':context.mode==='test'?'Kiểm tra độc lập':'Tự luyện';
          const key=q.task+' · '+modeLabel+' · '+issue.code;
          const examples=occurrences.get(key) ?? new Map();
          examples.set(q.questionId,{title:q.title,evidence:issue.evidence,suggestion:issue.suggestion,task:q.task});
          occurrences.set(key,examples);
        }
      }
      const teacherVersion = essay.versions.find(version => version.reviewRequests.some(review => review.evaluation));
      const evaluation = teacherVersion?.reviewRequests.find(review => review.evaluation)?.evaluation;
      if (teacherVersion && evaluation) {
        points.push({...context, id:essay.id, versionId:teacherVersion.id, versionNo:teacherVersion.versionNo,
          createdAt:teacherVersion.createdAt, source:'Giảng viên', scores:evaluation.scores as number[]});
      }
    }
    const assessmentEvaluations=[...assessments.values()].filter(assessment=>assessment.tasks.length===2)
      .sort((a,b)=>b.startedAt.getTime()-a.startedAt.getTime());
    const waiting=assessmentEvaluations.flatMap(assessment=>assessment.tasks.filter(task=>task.status==='waiting'));
    if (waiting.length) {
      const versions=await this.db.essayVersion.findMany({where:{id:{in:waiting.flatMap(task=>task.versionId ? [task.versionId] : [])}},
        select:{id:true,text:true,essay:{select:{questionVersion:{select:{id:true,title:true,type:true,task:true,imageUrl:true,referenceData:true}}}}}});
      const byId=new Map(versions.map(version=>[version.id,version]));
      let available=true;
      try {configured();} catch {available=false;}
      for (const task of waiting) {
        const version=task.versionId && byId.get(task.versionId);
        if (!version) continue;
        const length=gradingLength(version.text,task.task);
        if (length.wordCount<length.minimumGradingWords) task.status='short';
        else if (Object.keys(checkGradingSource(version.essay.questionVersion).fields).length) task.status='missing_source';
        else if (!available) task.status='unavailable';
      }
    }
    const repeatedIssues=[...occurrences].filter(([,examples])=>examples.size>=2)
      .sort((a,b)=>b[1].size-a[1].size).map(([code,examples])=>({code,examples:[...examples.values()]}));
    const recommendations=[];
    const usedQuestions=essays.map(e=>e.questionVersion.questionId);
    for(const issue of repeatedIssues.slice(0,2)) {
      const example=issue.examples[0];
      const next=await this.db.questionVersion.findFirst({where:{task:example.task,premium:false,status:'published',questionId:{notIn:usedQuestions}},
        orderBy:[{versionNo:'desc'},{questionId:'asc'}], select:{questionId:true,title:true,task:true}});
      if(next) usedQuestions.push(next.questionId);
      recommendations.push({code:issue.code,focus:example.suggestion,evidence:example.evidence,title:example.title,next});
    }
    return {
      targetBand:preference?.targetBand ?? 7, feedbackLanguage:preference?.feedbackLanguage ?? 'vi',
      practiceCount:essays.filter(e=>e.mode==='practice'&&e.versions.length).length,
      questionCount:new Set(essays.filter(e=>e.versions.length).map(e=>e.questionVersion.questionId)).size,
      assessmentCount:new Set(essays.filter(e=>e.assessmentSessionId && e.assessmentSession?.purpose!=='weekly' && e.versions.length).map(e=>e.assessmentSessionId)).size,
      versionCount:essays.reduce((n,e)=>n+e.versions.length,0), returned, submissions, points, assessmentEvaluations,
      examBands:[...exams].flatMap(([sessionId,{startedAt,purpose,task1,task2}]) =>
        task1 && task2 ? [{sessionId, startedAt, purpose, task1Title:task1.title, task2Title:task2.title,
          estimatedBand:roundToHalfBand((task1.band + 2 * task2.band) / 3)}] : []
      ).sort((a,b)=>b.startedAt.getTime()-a.startedAt.getTime()),
      singleCredits:credits.filter(c=>c.kind==='single').reduce((n,c)=>n+c.remaining,0),
      courseCredits:credits.filter(c=>c.kind==='course').reduce((n,c)=>n+c.remaining,0),
      repeatedIssues,recommendations,
    };
  }
}
