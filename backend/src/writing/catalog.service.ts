import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma.service';
import { writingSkills } from './skills';
import { task1Reference } from './task1-reference';

type Db = Prisma.TransactionClient;
export type QuestionScope = { questionId: string; premium: boolean };
export const metadata = {id: true, questionId: true, versionNo: true, title: true, task: true, type: true, topic: true, skills: true, premium: true} as const;
export const questionDetails = {...metadata, prompt: true, source: true, imageUrl: true, referenceData: true} as const;

export async function hasQuestionAccess(db: Db, question: QuestionScope, learnerId?: string) {
  if (!question.premium) return true;
  if (!learnerId) return false;
  return Boolean(await db.enrollment.findFirst({where: {
    learnerId, expiresAt: {gt: new Date()}, group: {assignments: {some: {questionVersion: {questionId: question.questionId}}}},
  }, select: {id: true}}));
}

export async function publishedVersion(db: Db, id: string, learnerId?: string) {
  const version = await db.questionVersion.findUnique({where: {id}, select: {...questionDetails, status: true}});
  if (!version || version.status !== 'published' || !await hasQuestionAccess(db, version, learnerId))
    throw new NotFoundException('Đề không khả dụng cho tài khoản này.');
  return version;
}

@Injectable()
export class CatalogService {
  constructor(private readonly db: PrismaService) {}
  async list(query: Record<string,string>, learnerId?: string) {
    if (query.task && !['Task 1', 'Task 2'].includes(query.task)) throw new BadRequestException('Task không hợp lệ.');
    if (query.freeOnly && !['true','false'].includes(query.freeOnly)) throw new BadRequestException('freeOnly không hợp lệ.');
    if (query.skill !== undefined && !writingSkills.includes(query.skill)) throw new BadRequestException('Kỹ năng không hợp lệ.');
    const records = await this.db.question.findMany({
      where: {id:query.cursor ? {gt:query.cursor} : undefined, versions: {some: {status: 'published'}}}, orderBy: {id:'asc'},
      select: {versions: {where: {status:'published'}, orderBy: {versionNo:'desc'}, take: 1, select: metadata}},
    });
    const matches = records.map(q => q.versions[0]).filter(q =>
      (!query.task || q.task === query.task) && (!query.type || q.type === query.type) &&
      (!query.topic || q.topic === query.topic) && (query.freeOnly !== 'true' || !q.premium) &&
      (!query.search || (q.title + ' ' + q.type).toLowerCase().includes(query.search.toLowerCase())) &&
      (!query.skill || (Array.isArray(q.skills) && q.skills.includes(query.skill))));
    const page = matches.slice(0,50);
    return {items: await Promise.all(page.map(async q => ({...q, accessible: await hasQuestionAccess(this.db, q, learnerId)}))),
      nextCursor: matches.length > page.length ? page.at(-1)?.questionId : null};
  }
  async detail(questionId: string, learnerId?: string) {
    const version = await this.db.questionVersion.findFirst({where:{questionId,status:'published'},orderBy:{versionNo:'desc'},select:questionDetails});
    if (!version || !await hasQuestionAccess(this.db, version, learnerId)) throw new NotFoundException('Đề không khả dụng cho tài khoản này.');
    return {...version, task1Reference:task1Reference(version)};
  }
}
