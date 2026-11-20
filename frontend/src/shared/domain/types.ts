export type Role = "learner" | "teacher" | "admin";
export type Task = "Task 1" | "Task 2";
export type Mode = "practice" | "test";
export type Scores = [number, number, number, number];
export interface Question {
  id: string;
  title: string;
  task: Task;
  type: string;
  topic: string;
  prompt: string;
  premium: boolean;
  status: "published" | "review" | "approved" | "draft";
  author: string;
  source: string;
  reviewedBy?: string;
}
export interface Feedback {
  scores: Scores;
  note: string;
  evidence: string;
  suggestion: string;
}
export interface Version {
  id: string;
  essayId: string;
  number: number;
  questionId: string;
  text: string;
  mode: Mode;
  createdAt: string;
  ai?: Feedback;
}
export interface Draft {
  questionId: string;
  text: string;
  outline: string;
  mode: Mode;
  savedAt: string;
  deadline?: number;
  locked?: boolean;
}
export interface Review {
  id: string;
  versionId: string;
  source: "single" | "course";
  teacher: string;
  status: "waiting" | "marking" | "returned" | "cancelled";
  dueAt: string;
  feedback?: Feedback;
  reason?: string;
}
export interface Order {
  id: string;
  product: "single" | "course";
  status: "pending" | "success" | "failed";
  createdAt: string;
}
export interface Enrollment {
  expiresAt: string;
  credits: number;
}
export interface Message {
  id: string;
  role: "user" | "assistant";
  text: string;
}
export interface Assignment {
  id: string;
  title: string;
  questionId: string;
  dueAt: string;
  versionId?: string;
}
export interface Ticket {
  id: string;
  text: string;
  status: "open" | "resolved";
}
export interface AppState {
  schema: 1;
  target: number;
  questions: Question[];
  drafts: Record<string, Draft>;
  versions: Version[];
  reviews: Review[];
  orders: Order[];
  singleCredits: number;
  enrollment?: Enrollment;
  assignments: Assignment[];
  chats: Record<string, Message[]>;
  tickets: Ticket[];
  users: { id: string; name: string; role: Role; active: boolean }[];
  config: { courseDays: number; courseCredits: number; aiVersion: string };
}
