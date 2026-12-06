import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Prisma, PrismaClient } from '@prisma/client';
import { task1Reference } from './task1-reference';

type PracticeQuestion = {
  id: string; task: string; title: string; type: string; topic: string;
  skills: string[]; prompt: string; figure?: Prisma.InputJsonObject;
};

// Stable curriculum IDs let weekly assignments pin a published version.
// An existing version is never overwritten when the catalog is initialized again.
export async function seedWriting(db: PrismaClient) {
  const chart = (name:string) => 'data:image/png;base64,' + readFileSync(resolve(process.cwd(), 'src/writing/assets', name)).toString('base64');
  const charts = {
    q2: {imageUrl:chart('renewables.png'),referenceData:{unit:'%',years:[2010,2020],series:[
      {region:'Region A',values:[10,30]}, {region:'Region B',values:[20,45]}, {region:'Region C',values:[15,25]}]}},
    q6: {imageUrl:chart('commute.png'),referenceData:{unit:'minutes',years:[2005,2010,2015],series:[
      {region:'Ashford',values:[28,35,38]}, {region:'Birchton',values:[40,36,30]}, {region:'Cedarbay',values:[22,24,27]}]}},
  };
  const questions = [
    { id: 'q1', skills: ['TR', 'CC'], title: 'Public transport & urban life', topic: 'Xã hội', type: 'Opinion', prompt: 'Governments should spend more money on public transport than on building new roads. To what extent do you agree or disagree?' },
    { id: 'q2', skills: ['TA', 'LR'], title: 'A changing energy landscape', topic: 'Môi trường', type: 'Bar chart', prompt: 'The chart shows the percentage of electricity generated from renewable sources in three regions in 2010 and 2020. Summarise the main features and make comparisons where relevant.' },
    { id: 'q3', skills: ['TR', 'CC'], title: 'Learning beyond the classroom', topic: 'Giáo dục', type: 'Discussion', prompt: 'Some people believe students learn more effectively in a classroom. Others prefer online learning. Discuss both views and give your own opinion.' },
    { id: 'q4', skills: ['TR', 'GRA'], title: 'The future of remote work', topic: 'Công việc', type: 'Advantages / Disadvantages', prompt: 'More employees are choosing to work from home. Do the advantages of this development outweigh the disadvantages?' },
    { id: 'q5', skills: ['TR', 'LR'], title: 'Technology & human connection', topic: 'Công nghệ', type: 'Opinion', prompt: 'Digital technology makes it easier to keep in touch, yet some people believe it weakens relationships. To what extent do you agree or disagree?' },
    { id: 'q6', skills: ['TA', 'GRA'], title: 'The changing commute', topic: 'Giao thông', type: 'Bar chart', prompt: 'The chart shows average travel time to work in three towns in 2005, 2010 and 2015. Summarise the main features, and make comparisons where relevant.' },
    { id: 'q7', skills: ['TR', 'CC'], title: 'Protecting our green spaces', topic: 'Môi trường', type: 'Problem / Solution', prompt: 'Many cities are losing their green spaces. What problems does this cause and what solutions can you suggest?' },
  ];
  const additional: PracticeQuestion[] = JSON.parse(readFileSync(
    resolve(process.cwd(), 'src/writing/assets/practice-catalog.json'), 'utf8'));
  const curriculum: PracticeQuestion[] = [
    ...questions.map(q => ({...q, task: q.id in charts ? 'Task 1' : 'Task 2'})),
    ...additional,
  ];
  for (const {id, figure, ...question} of curriculum) {
    const graph = figure ? {imageUrl: chart(id + '.png'), referenceData: figure}
      : id === 'q2' || id === 'q6' ? charts[id] : undefined;
    const reference = task1Reference({...question, id:id+'-v1', referenceData:graph?.referenceData});
    if (reference?.status === 'needs_review') throw Error(`Task 1 fixture ${id}: ${reference.issues.join(' ')}`);
    await db.question.upsert({
      where: {id}, update: {},
      create: { id, versions: {create: {
        ...question, id: id + '-v1', versionNo: 1,
        status: 'published', premium: ['q4', 'q5'].includes(id),
        source: graph ? 'WritePath · Hình và dữ liệu tự biên soạn để luyện viết.' : 'WritePath · Đề luyện viết tự biên soạn.',
        rights: 'Học liệu tự biên soạn cho WritePath.',
        ...(graph && reference?.status === 'ready' ? {imageUrl:graph.imageUrl, referenceData:reference.data} : {}),
      }}},
    });
  }
}
