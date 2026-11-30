import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { BookOpen, Maximize2 } from "lucide-react";
import { Modal } from "../../shared/components/ui";
import type { QuestionDetail } from "./api";
import { SampleAnswer } from "./SampleAnswer";

type Props = {
  question: QuestionDetail;
  practice: boolean;
  editor: RefObject<HTMLTextAreaElement | null>;
};

export function TaskOnePrompt({question, practice, editor}: Props) {
  const location = useLocation();
  const navigate = useNavigate();
  const open = location.state?.taskOneFigure === location.pathname;
  const wasOpen = useRef(open);
  const [zoomed, setZoomed] = useState(false);
  const position = useRef({start: 0, end: 0, direction: "none" as HTMLTextAreaElement["selectionDirection"], top: 0, left: 0});
  function openPrompt() {
    navigate(location.pathname + location.search, {
      state: {...location.state, taskOneFigure: location.pathname},
    });
  }
  function resumeWriting() {
    navigate(-1);
  }
  useLayoutEffect(() => {
    const closed = wasOpen.current && !open;
    wasOpen.current = open;
    const area = editor.current;
    if (!area) return;
    if (open) {
      position.current = {
        start: area.selectionStart, end: area.selectionEnd, direction: area.selectionDirection,
        top: area.scrollTop, left: area.scrollLeft,
      };
      setZoomed(false);
    }
    if (!closed) return;
    const {start, end, direction, top, left} = position.current;
    area.focus({preventScroll: true});
    area.setSelectionRange(start, end, direction);
    area.scrollTop = top;
    area.scrollLeft = left;
    area.scrollIntoView({block: "nearest"});
  }, [open, editor]);
  const figure = question.imageUrl && <img src={question.imageUrl} alt={question.title}/>;
  const instructions = <>
    <p lang="en">{question.prompt}</p>
    <small>{question.source}</small>
    {practice && <SampleAnswer versionId={question.id}/>}
  </>;
  return <>
    <section className="card task-one-sheet" aria-label="Đề bài Task 1">
      <header><h2><BookOpen size={18}/> Đề bài Task 1</h2>
        <button className="text-link" onClick={openPrompt}><Maximize2 size={16}/> Xem lớn</button>
      </header>
      {figure}
      <div className="task-one-instructions">{instructions}</div>
    </section>
    <button className="button task-one-launch" aria-haspopup="dialog" onClick={openPrompt}>
      <BookOpen size={18}/> Xem đề Task 1
    </button>
    {open && <Modal title={question.title} onClose={resumeWriting}>
      <div className="task-one-reader">
        <div className="task-one-reader-body">
          {figure && <div className="task-one-figure" data-zoomed={zoomed} tabIndex={0}
            role="region" aria-label="Hình đề bài Task 1">{figure}</div>}
          <div className="task-one-instructions">{instructions}</div>
        </div>
        <footer>
          {figure && <button className="button secondary" aria-pressed={zoomed} onClick={()=>setZoomed(!zoomed)}>
            {zoomed ? "Thu nhỏ hình" : "Phóng to hình"}
          </button>}
          <button className="button" onClick={resumeWriting}>Tiếp tục viết</button>
        </footer>
      </div>
    </Modal>}
  </>;
}
