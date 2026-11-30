import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

type Scores = {criteria: Array<{criterion:string;score:number}>};
type Explanation = {priorities: Array<{code:string;evidence:string;suggestion:string}>};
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
      this.db.essay.findMany({where:{learnerId}, orderBy:{createdAt:'desc'},select:{id:true,mode:true,assessmentSessionId:true,assessmentSession:{select:{purpose:true,startedAt:true}},questionVersion:{select:{questionId:true,title:true,task:true}},
        versions:{orderBy:{versionNo:'desc'},select:{versionNo:true,createdAt:true,
          aiJobs:{where:{kind:'evaluation'},orderBy:{createdAt:'desc'},select:{scoring:true,explanation:true}},
          reviewRequests:{where:{status:'returned'},select:{evaluation:{select:{scores:true}}}}}}}}),
      this.db.creditGrant.findMany({where:{learnerId,OR:[{expiresAt:null},{expiresAt:{gt:new Date()}}]},select:{kind:true,remaining:true}}),
      this.db.reviewRequest.count({where:{learnerId,status:'returned'}}),
    ]);
    const occurrences=new Map<string,Map<string,{title:string;evidence:string;suggestion:string;task:string}>>();
    const points:Array<{id:string;questionId:string;title:string;mode:string;task:string;source:string;scores:number[];createdAt:Date}>=[];
    type TaskResult = {title:string; band:number};
    type Exam = {startedAt:Date; purpose:string; task1?:TaskResult; task2?:TaskResult};
    const exams=new Map<string,Exam>();
    for (const essay of essays) {
      const v=essay.versions[0];
      if (!v) continue;
      const q=essay.questionVersion;
      const context={id:essay.id,questionId:q.questionId,title:q.title,mode:essay.assessmentSession?.purpose==='weekly'?'weekly':essay.mode,task:q.task,createdAt:v.createdAt};
      const scored = v.aiJobs.find(job=>job.scoring);
      if (scored) {
        const data=scored.scoring as unknown as Scores;
        const scores=[q.task==='Task 1'?'TA':'TR','CC','LR','GRA'].map(c=>data.criteria?.find(x=>x.criterion===c)?.score);
        if (scores.every((n):n is number=>typeof n==='number' && Number.isFinite(n))) {
          points.push({...context,source:'AI',scores});
          const session = essay.assessmentSession;
          if (essay.assessmentSessionId && session && session.purpose !== 'weekly') {
            const exam: Exam = exams.get(essay.assessmentSessionId) ?? {...session};
            exam[q.task === 'Task 1' ? 'task1' : 'task2'] = {title:q.title, band:scores.reduce((a,b)=>a+b,0)/4};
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
      for (const r of v.reviewRequests) if (r.evaluation) points.push({...context,source:'Giảng viên',scores:r.evaluation.scores as number[]});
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
      versionCount:essays.reduce((n,e)=>n+e.versions.length,0), returned, points,
      examBands:[...exams].flatMap(([sessionId,{startedAt,purpose,task1,task2}]) =>
        task1 && task2 ? [{sessionId, startedAt, purpose, task1Title:task1.title, task2Title:task2.title,
          estimatedBand:Math.round(2*(task1.band+2*task2.band)/3)/2}] : []
      ).sort((a,b)=>b.startedAt.getTime()-a.startedAt.getTime()),
      singleCredits:credits.filter(c=>c.kind==='single').reduce((n,c)=>n+c.remaining,0),
      courseCredits:credits.filter(c=>c.kind==='course').reduce((n,c)=>n+c.remaining,0),
      repeatedIssues,recommendations,
    };
  }
}
