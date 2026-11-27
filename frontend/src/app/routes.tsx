import { Routes, Route, Navigate } from "react-router-dom";
import Dashboard from "../features/dashboard/Dashboard";
import Practice from "../features/practice/Practice";
import Writer from "../features/practice/Writer";
import Courses from "../features/courses/Courses";
import Reviews from "../features/reviews/Reviews";
import {
  Assessment,
  History,
  Progress
} from "../features/learning/Learning";
import {
  AdminOverview,
  AdminReviews,
  Settings,
  Support,
  TeacherGroup,
  TeacherQueue,
} from "../features/management/Management";
import Group from "../features/courses/Group";
import { AdminUsers } from "../features/management/AdminUsers";
import { Content } from "../features/management/Content";
export function WorkspaceRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/practice" element={<Practice />} />
      <Route path="/write/:id" element={<Writer />} />
      <Route path="/assessment" element={<Assessment />} />
      <Route path="/history" element={<History />} />
      <Route path="/progress" element={<Progress />} />
      <Route path="/courses" element={<Courses />} />
      <Route path="/group" element={<Group />} />
      <Route path="/reviews" element={<Reviews />} />
      <Route path="/support" element={<Support />} />
      <Route path="/teacher" element={<TeacherQueue />} />
      <Route path="/teacher/group" element={<TeacherGroup />} />
      <Route path="/teacher/content" element={<Content />} />
      <Route path="/admin" element={<AdminOverview />} />
      <Route path="/admin/users" element={<AdminUsers />} />
      <Route path="/admin/content" element={<Content admin />} />
      <Route path="/admin/reviews" element={<AdminReviews />} />
      <Route path="/admin/settings" element={<Settings />} />
      <Route path="/admin/support" element={<Support admin />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
