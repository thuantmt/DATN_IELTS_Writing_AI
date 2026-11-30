import { useEffect, useId, useRef } from "react";
import type { PointerEvent, ReactNode } from "react";
import { X, ArrowUpRight, FileText } from "lucide-react";
export function Badge({
  children,
  tone = "green",
}: {
  children: ReactNode;
  tone?: string;
}) {
  return <span className={"badge " + tone}>{children}</span>;
}
export function Heading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  );
}
export function Empty({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="empty">
      <span className="empty-icon">
        <FileText size={28} />
      </span>
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  );
}
function isDialogBackdrop(e: PointerEvent<HTMLDialogElement>) {
  if (e.target !== e.currentTarget) return false;
  const rect = e.currentTarget.getBoundingClientRect();
  return e.clientX < rect.left || e.clientX >= rect.right ||
    e.clientY < rect.top || e.clientY >= rect.bottom;
}

export function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  const headingId = useId();
  const ref = useRef<HTMLDialogElement>(null);
  const backdropPress = useRef<{ id: number; x: number; y: number } | null>(null);
  const backdropClick = useRef(false);
  useEffect(() => {
    const d = ref.current;
    d?.showModal();
    return () => d?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={headingId}
      onCancel={e=>{e.preventDefault();onClose();}}
      onPointerDown={(e) => {
        backdropClick.current = false;
        backdropPress.current = e.isPrimary && e.button === 0 && isDialogBackdrop(e)
          ? { id: e.pointerId, x: e.clientX, y: e.clientY } : null;
      }}
      onPointerMove={(e) => {
        const start = backdropPress.current;
        if (start?.id === e.pointerId &&
          (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 5 || !isDialogBackdrop(e))) {
          backdropPress.current = null;
        }
      }}
      onPointerUp={(e) => {
        const start = backdropPress.current;
        backdropClick.current = start?.id === e.pointerId && isDialogBackdrop(e) &&
          Math.hypot(e.clientX - start.x, e.clientY - start.y) <= 5;
        backdropPress.current = null;
      }}
      onPointerCancel={() => {
        backdropPress.current = null;
        backdropClick.current = false;
      }}
      onClick={(e) => {
        const dismiss = backdropClick.current && e.target === e.currentTarget;
        backdropClick.current = false;
        if (dismiss) onClose();
      }}
    >
      <div className="modal-head">
        <h2 id={headingId}>{title}</h2>
        <button
          className="icon-button"
          aria-label="Đóng hộp thoại"
          onClick={onClose}
        >
          <X size={20} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function DateLabel({ date }: { date: string }) {
  return (
    <>
      {new Date(date).toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })}
    </>
  );
}
export function SectionTitle({
  title,
  action,
}: {
  title: string;
  action?: ReactNode;
}) {
  return (
    <div className="section-title">
      <h2>{title}</h2>
      {action}
    </div>
  );
}
export function Arrow() {
  return <ArrowUpRight size={17} />;
}
export function EnergyChart() {
  return (
    <figure className="energy-chart">
      <figcaption>Electricity from renewable sources (%)</figcaption>
      <svg
        viewBox="0 0 450 210"
        role="img"
        aria-label="Tỷ lệ điện tái tạo: Anh 10% năm 2010 và 30% năm 2020; Đức 20% và 45%; Pháp 15% và 25%."
      >
        {[0, 10, 20, 30, 40, 50].map((n, i) => (
          <g key={n}>
            <line
              x1="35"
              y1={165 - i * 28}
              x2="440"
              y2={165 - i * 28}
              stroke="#e3e7e2"
            />
            <text x="10" y={169 - i * 28} fontSize="11" fill="#65716b">
              {n}
            </text>
          </g>
        ))}
        {[
          [10, 30],
          [20, 45],
          [15, 25],
        ].map((v, i) => (
          <g key={i}>
            <rect
              x={70 + i * 125}
              y={165 - v[0] * 2.8}
              width="28"
              height={v[0] * 2.8}
              rx="3"
              fill="#a3c4b8"
            />
            <rect
              x={103 + i * 125}
              y={165 - v[1] * 2.8}
              width="28"
              height={v[1] * 2.8}
              rx="3"
              fill="#176355"
            />
            <text x={100 + i * 125} y="187" textAnchor="middle" fontSize="12">
              {["UK", "Germany", "France"][i]}
            </text>
          </g>
        ))}
      </svg>
      <div className="chart-legend">
        <span>● 2010</span>
        <span>● 2020</span>
      </div>
      <small>Dữ liệu minh họa tự biên soạn.</small>
    </figure>
  );
}
