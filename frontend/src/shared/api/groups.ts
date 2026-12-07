import { api } from "./client";

export type Person = { id: string; displayName: string };
export type GroupInfo = {
  id: string;
  name: string;
  courseTitle: string;
  teacher: Person | null;
};
export type Enrollment = {
  id: string;
  groupId: string;
  expiresAt: string;
  startsAt: string;
  group: GroupInfo;
};
export type Week = {
  id: string;
  title: string;
  week: number;
  mode: string;
  questionVersionId: string;
  questionVersion: { questionId: string; title: string };
  opensAt: string | null;
  dueAt: string | null;
  submissions: {
    id: string;
    learner: Person;
    submittedAt: string;
    essayVersionId: string;
    enrollmentId: string;
  }[];
};
export type GroupData = {
  exercises: {id:string;enrollmentId:string;instruction:string;answer:string|null;submittedAt:string|null;questionVersion:{title:string}}[];
  group: GroupInfo;
  enrollment: Enrollment | null;
  members: {
    id: string;
    learner: Person;
    startsAt: string;
    expiresAt: string;
  }[];
  assignments: Week[];
};

export function getGroupAssignments(groupId: string) {
  return api<GroupData>("/groups/" + encodeURIComponent(groupId) + "/assignments");
}

export async function getCurrentCourseProgress() {
  // Match the first enrollment selected by “Khóa của tôi”.
  const [current] = await api<Enrollment[]>("/me/enrollments");
  if (!current) return null;
  const { group, assignments } = await getGroupAssignments(current.groupId);
  return {
    title: group.courseTitle,
    total: assignments.length,
    submitted: assignments.filter(assignment => assignment.submissions.length > 0).length,
  };
}
