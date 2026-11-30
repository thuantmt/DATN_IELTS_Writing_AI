import { loadRows } from "./service";
import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../../shared/api/client";
import { Badge, Empty, Heading, Modal } from "../../shared/components/ui";
import type { Enrollment, GroupInfo, Person, Version } from "./service";
import {
  dateTime,
  post,
  Result,
  State,
  useAction,
  useResource,
} from "./service";

type Week = {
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
type GroupData = {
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
function ExtraExercises({groupId,data,teacher,reload}:{groupId:string;data:GroupData;teacher:boolean;reload:()=>void}){
  const action=useAction();
  const [editing,setEditing]=useState(false);
  const [intentKey,setIntentKey]=useState(()=>crypto.randomUUID());
  const activeMembers=data.members.filter(m=>Date.parse(m.startsAt)<=Date.now() && Date.parse(m.expiresAt)>Date.now());
  const currentEnrollment=data.enrollment;
  return <section className="card"><h2>Bài bổ trợ cá nhân</h2>
    <Result action={action}/>
    {teacher && activeMembers.length>0 && data.assignments.length>0 && <button className="button secondary" onClick={()=>setEditing(true)}>Giao bài bổ trợ</button>}
    {editing && <Modal title="Giao bài bổ trợ" onClose={()=>setEditing(false)}>
      <form onChange={()=>setIntentKey(crypto.randomUUID())} onSubmit={e=>{
        e.preventDefault();
        const form=new FormData(e.currentTarget);
        action.run(()=>post("/groups/"+groupId+"/exercises",Object.fromEntries(form),intentKey),()=>{setEditing(false);setIntentKey(crypto.randomUUID());reload();},"Đã giao bài bổ trợ.");
      }}>
        <label className="field">Học viên<select name="enrollmentId">{activeMembers.map(m=><option key={m.id} value={m.id}>{m.learner.displayName}</option>)}</select></label>
        <label className="field">Đề của nhóm<select name="questionVersionId">{data.assignments.map(w=><option key={w.id} value={w.questionVersionId}>Tuần {w.week} · {w.questionVersion.title}</option>)}</select></label>
        <label className="field">Yêu cầu luyện tập<textarea name="instruction" maxLength={3000} required/></label>
        <Result action={action}/><button className="button" disabled={action.busy}>Giao cho học viên</button>
      </form></Modal>}
    {!data.exercises.length && <p>Chưa có bài bổ trợ.</p>}
    {data.exercises.map(x=><article key={x.id} className="assignment">
      <div className="grow"><strong>{x.questionVersion.title}</strong>
      {teacher && <small>{data.members.find(m=>m.id===x.enrollmentId)?.learner.displayName}</small>}
      <p className="essay-text">{x.instruction}</p>
      {x.submittedAt?<><small>Đã nộp · {dateTime(x.submittedAt)}</small><p className="essay-text">{x.answer}</p></>:!teacher && currentEnrollment?.id===x.enrollmentId && Date.parse(currentEnrollment.expiresAt)>Date.now()?
        <form onSubmit={e=>{e.preventDefault();const form=new FormData(e.currentTarget);action.run(()=>post("/group-exercises/"+x.id+"/answer",{answer:form.get("answer")}),reload,"Đã nhận bài bổ trợ.");}}>
          <label className="field">Bài làm bổ trợ<textarea name="answer" maxLength={12000} required/></label><button className="button secondary" disabled={action.busy}>Nộp bài bổ trợ</button>
        </form>:<small>Chưa nộp</small>}
      </div>
    </article>)}
  </section>;
}
export function GroupView({
  groupId,
  teacher = false,
}: {
  groupId: string;
  teacher?: boolean;
}) {
  const resource = useResource(
    () =>
      Promise.all([
        api<GroupData>("/groups/" + groupId + "/assignments"),
        teacher
          ? Promise.resolve([] as Version[])
          : loadRows<Version>("/me/review-versions"),
      ]),
    [groupId],
  );
  const [target, setTarget] = useState<Week | null>(null),
    [selected, setSelected] = useState("");
  const action = useAction();
  const navigate = useNavigate();
  const [query] = useSearchParams();
  const assignmentId = query.get("assignment");
  useEffect(() => {
    if (resource.data && assignmentId) document.getElementById("week-"+assignmentId)?.focus();
  }, [resource.data, assignmentId]);
  if (!resource.data) return <State resource={resource} />;
  const [data, versions] = resource.data;
  const { group, enrollment, members, assignments } = data;
  const candidates = versions.filter(
    (v) =>
      v.questionVersionId === target?.questionVersionId &&
      v.mode === target?.mode,
  );
  return (
    <>
      <Heading
        eyebrow={teacher ? "NHÓM PHỤ TRÁCH" : "KHÓA CỦA TÔI"}
        title={group.courseTitle}
        description={
          group.name +
          " · IELTS Academic Task 2" +
          (group.teacher ? " · " + group.teacher.displayName : "")
        }
      />
      {enrollment && (
        <div className="course-strip">
          <span>Hạn khóa: {dateTime(enrollment.expiresAt)}</span>
          <span>
            {assignments.filter((w) => w.submissions.length).length} /{" "}
            {assignments.length} bài đã nộp
          </span>
        </div>
      )}
      <p className="notice">
        Nộp bài tuần chỉ ghi nhận hoàn thành. Gửi giảng viên chấm là một thao
        tác riêng.
      </p>
      <Result action={action} />
      <div className="assignment-list">
        {assignments.map((w) => {
          const open =
            (!w.opensAt || Date.parse(w.opensAt) <= Date.now()) &&
            (!w.dueAt || Date.now() < Date.parse(w.dueAt));
          return (
            <div className="card assignment" key={w.id} id={"week-"+w.id} tabIndex={-1}>
              <span className="assignment-index">0{w.week}</span>
              <div className="grow">
                <h3>{w.title}</h3>
                <p>
                  {w.questionVersion.title} ·{" "}
                  {w.mode === "practice" ? "Luyện tập" : "Kiểm tra"}
                </p>
                <small>
                  {w.dueAt
                    ? "Hạn nộp " + dateTime(w.dueAt)
                    : "Hạn mặc định theo tuần kể từ ngày ghi danh"}
                </small>
                {!teacher && w.submissions[0] && (
                  <p>
                    <Badge>Đã nộp</Badge> Biên nhận {w.submissions[0].id}
                  </p>
                )}
              </div>
              <div className="assignment-actions">
                {teacher ? (
                  <button
                    className="button secondary"
                    onClick={() => setTarget(w)}
                  >
                    Chỉnh bài tuần
                  </button>
                ) : (
                  open && (
                    <>
                      <button
                        className="text-link"
                        disabled={action.busy}
                        onClick={() =>
                          action.run(async () => {
                            const essay = await post<{ id: string }>(
                              "/assignments/" + w.id + "/start",
                            );
                            navigate("/write/" + essay.id);
                          })
                        }
                      >
                        Làm bài
                      </button>
                      <button
                        className="button secondary"
                        disabled={!!w.submissions.length}
                        onClick={() => {
                          setTarget(w);
                          setSelected("");
                        }}
                      >
                        Nộp bản viết
                      </button>
                    </>
                  )
                )}
              </div>
            </div>
          );
        })}
      </div>
      {teacher && (
        <div className="card table-scroll">
          <h2>Tiến độ học viên</h2>
          <table>
            <thead>
              <tr>
                <th>Học viên</th>
                <th>Thời hạn</th>
                {assignments.map((w) => (
                  <th key={w.id}>Tuần {w.week}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {members.map((m) => (
                <tr key={m.id}>
                  <td>{m.learner.displayName}</td>
                  <td>{dateTime(m.expiresAt)}</td>
                  {assignments.map((w) => (
                    <td key={w.id}>
                      {w.submissions.some((s) => s.enrollmentId === m.id)
                        ? "Đã nộp"
                        : "Chưa nộp"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {!members.length && <p>Chưa có học viên ghi danh.</p>}
        </div>
      )}
      <ExtraExercises groupId={groupId} data={data} teacher={teacher} reload={resource.reload}/>
      {target &&
        (teacher ? (
          <EditWeek
            week={target}
            groupId={groupId}
            close={() => setTarget(null)}
            saved={() => {
              setTarget(null);
              resource.reload();
            }}
          />
        ) : (
          <Modal
            title={"Nộp bài tuần " + target.week}
            onClose={() => setTarget(null)}
          >
            <label className="field">
              Phiên bản cùng đề và chế độ
              <select
                value={selected}
                onChange={(e) => setSelected(e.target.value)}
              >
                <option value="">Chọn phiên bản</option>
                {candidates.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.title} · V{v.versionNo} · {v.id.slice(0, 8)}
                  </option>
                ))}
              </select>
            </label>
            {!candidates.length && (
              <p>Hãy chốt một bản viết cho đề và chế độ đã giao.</p>
            )}
            <Result action={action} />
            <button
              className="button"
              disabled={!selected || action.busy}
              onClick={() =>
                action.run(
                  () =>
                    post("/assignments/" + target.id + "/submissions", {
                      essayVersionId: selected,
                    }),
                  () => {
                    setTarget(null);
                    resource.reload();
                  },
                  "Đã ghi nhận bài tuần.",
                )
              }
            >
              Xác nhận nộp bài tuần
            </button>
          </Modal>
        ))}
    </>
  );
}
function EditWeek({
  week,
  groupId,
  close,
  saved,
}: {
  week: Week;
  groupId: string;
  close: () => void;
  saved: () => void;
}) {
  const choices = useResource(() =>
      api<{ id: string; title: string; versionNo: number }[]>(
        "/teacher/assignment-questions",
      ),
    ),
    action = useAction();
  function local(s: string | null) {
    if (!s) return "";
    const d = new Date(s);
    return new Date(+d - d.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
  }
  return (
    <Modal title={"Giao bài tuần " + week.week} onClose={close}>
      {!choices.data ? (
        <State resource={choices} />
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            action.run(
              () =>
                post("/groups/" + groupId + "/assignments", {
                  week: week.week,
                  title: f.get("title"),
                  questionVersionId: f.get("question"),
                  mode: f.get("mode"),
                  opensAt: new Date(String(f.get("open"))).toISOString(),
                  dueAt: new Date(String(f.get("due"))).toISOString(),
                }),
              saved,
            );
          }}
        >
          <label className="field">
            Tên bài
            <input name="title" defaultValue={week.title} required />
          </label>
          <label className="field">
            Phiên bản đề
            <select name="question" defaultValue={week.questionVersionId}>
              {choices.data.map((q) => (
                <option key={q.id} value={q.id}>
                  {q.title} · V{q.versionNo}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            Chế độ
            <select name="mode" defaultValue={week.mode}>
              <option value="practice">Luyện tập</option>
              <option value="test">Kiểm tra</option>
            </select>
          </label>
          <label className="field">
            Mở từ
            <input
              type="datetime-local"
              name="open"
              defaultValue={local(week.opensAt)}
              required
            />
          </label>
          <label className="field">
            Hạn nộp
            <input
              name="due"
              type="datetime-local"
              defaultValue={local(week.dueAt)}
              required
            />
          </label>
          <Result action={action} />
          <button className="button" disabled={action.busy}>
            Công bố bài tuần
          </button>
        </form>
      )}
    </Modal>
  );
}
export function Group() {
  const r = useResource(() => loadRows<Enrollment>("/me/enrollments"));
  if (!r.data) return <State resource={r} />;
  if (!r.data.length)
    return (
      <Empty
        title="Nhóm học dành cho học viên trong khóa"
        description="Khóa Writing Foundation bao gồm lộ trình, đề riêng và nhóm học."
        action={
          <Link className="button" to="/courses">
            Khám phá khóa luyện
          </Link>
        }
      />
    );
  return <GroupView groupId={r.data[0].groupId} />;
}
export default Group;
