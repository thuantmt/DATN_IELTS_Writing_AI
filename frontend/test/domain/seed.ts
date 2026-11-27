import type { AppState, Question } from "./types";
export const sampleEssay = `In many cities, public transport is becoming an increasingly important part of everyday life. Some people believe that governments should invest more in transport networks than in building new roads. I largely agree with this view because reliable public transport can reduce congestion and make cities more accessible.

Firstly, a well-connected bus and rail network offers people a practical alternative to driving. If services are frequent and affordable, commuters are more likely to leave their cars at home. For example, an express bus route connecting residential areas to business districts can carry many passengers using much less road space than individual cars. This can help to reduce both traffic and emissions during peak hours.

Secondly, public transport supports people who cannot afford a private vehicle. Students and low-income workers depend on affordable travel to reach schools and workplaces. Investing in accessible stations and reliable services therefore improves their access to opportunities. However, governments should also maintain existing roads, since buses and emergency vehicles rely on them.

In conclusion, I believe that public transport should receive a larger share of transport investment. It has the potential to reduce congestion while making essential services available to more people, provided that road maintenance is not neglected.`;
export const questions: Question[] = [
  {
    id: "q1",
    title: "Public transport & urban life",
    task: "Task 2",
    type: "Opinion",
    topic: "Xã hội",
    premium: false,
    status: "published",
    author: "teacher-a",
    reviewedBy: "teacher-b",
    source: "Đề tự biên soạn",
    prompt:
      "Governments should spend more money on public transport rather than building new roads. To what extent do you agree or disagree?",
  },
  {
    id: "q2",
    title: "A changing energy landscape",
    task: "Task 1",
    type: "Bar chart",
    topic: "Môi trường",
    premium: false,
    status: "published",
    author: "teacher-a",
    reviewedBy: "teacher-b",
    source: "Đề và dữ liệu tự biên soạn",
    prompt:
      "The chart below shows the percentage of electricity generated from renewable sources in three countries in 2010 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
  },
  {
    id: "q3",
    title: "Learning beyond the classroom",
    task: "Task 2",
    type: "Discussion",
    topic: "Giáo dục",
    premium: false,
    status: "published",
    author: "teacher-b",
    reviewedBy: "teacher-a",
    source: "Đề tự biên soạn",
    prompt:
      "Some people think that students learn more effectively in a classroom, while others believe online learning is better. Discuss both views and give your own opinion.",
  },
  {
    id: "q4",
    title: "The future of remote work",
    task: "Task 2",
    type: "Advantages / Disadvantages",
    topic: "Công việc",
    premium: true,
    status: "published",
    author: "teacher-a",
    reviewedBy: "teacher-b",
    source: "Đề tự biên soạn",
    prompt:
      "More people are choosing to work from home. Do the advantages of this development outweigh the disadvantages?",
  },
  {
    id: "q5",
    title: "Technology & human connection",
    task: "Task 2",
    type: "Opinion",
    topic: "Công nghệ",
    premium: true,
    status: "published",
    author: "teacher-a",
    reviewedBy: "teacher-b",
    source: "Đề tự biên soạn",
    prompt:
      "Some people believe that technology makes people less sociable. To what extent do you agree or disagree?",
  },
  {
    id: "q6",
    title: "Protecting our green spaces",
    task: "Task 2",
    type: "Problem / Solution",
    topic: "Môi trường",
    premium: false,
    status: "approved",
    author: "teacher-b",
    reviewedBy: "teacher-a",
    source: "Đề tự biên soạn",
    prompt:
      "Many cities are losing their green spaces. What problems does this cause and what solutions can you suggest?",
  },
];
export function seed(): AppState {
  const now = Date.now();
  return {
    schema: 1,
    target: 7,
    questions,
    drafts: {
      q1: {
        questionId: "q1",
        text: sampleEssay,
        outline:
          "1. Giảm tắc nghẽn\n2. Cơ hội tiếp cận giao thông\n3. Cân bằng với bảo trì đường bộ",
        mode: "practice",
        savedAt: new Date(now).toISOString(),
      },
    },
    versions: [
      {
        id: "v-demo",
        essayId: "essay-q3",
        number: 1,
        questionId: "q3",
        text: "Online education can make learning more accessible. Students in remote areas can attend classes without travelling. However, face-to-face lessons offer direct interaction with teachers and other students. Both approaches have value, and a combination may work well.",
        mode: "practice",
        createdAt: new Date(now - 86400000 * 2).toISOString(),
        ai: {
          scores: [5.5, 6, 6, 5.5],
          note: "Ví dụ kết quả minh họa: bài còn ngắn và cần phát triển cả hai quan điểm.",
          evidence: "Both approaches have value",
          suggestion:
            "Giải thích vì sao từng phương pháp phù hợp với một nhóm người học.",
        },
      },
    ],
    reviews: [],
    orders: [],
    singleCredits: 1,
    assignments: [
      {
        id: "a1",
        title: "Tuần 1 · Xây dựng luận điểm",
        questionId: "q1",
        dueAt: new Date(now + 86400000 * 7).toISOString(),
      },
      {
        id: "a2",
        title: "Tuần 2 · Phát triển ví dụ",
        questionId: "q4",
        dueAt: new Date(now + 86400000 * 14).toISOString(),
      },
      {
        id: "a3",
        title: "Tuần 3 · Liên kết ý",
        questionId: "q5",
        dueAt: new Date(now + 86400000 * 21).toISOString(),
      },
      {
        id: "a4",
        title: "Tuần 4 · Hoàn thiện bài viết",
        questionId: "q3",
        dueAt: new Date(now + 86400000 * 28).toISOString(),
      },
    ],
    chats: {},
    tickets: [],
    users: [
      { id: "learner-a", name: "Minh Anh", role: "learner", active: true },
      { id: "teacher-a", name: "Nguyễn Hà", role: "teacher", active: true },
      { id: "teacher-b", name: "Trần Minh", role: "teacher", active: true },
      { id: "admin-a", name: "Quản trị viên", role: "admin", active: true },
    ],
    config: { courseDays: 28, courseCredits: 2, aiVersion: "mock-v1" },
  };
}
