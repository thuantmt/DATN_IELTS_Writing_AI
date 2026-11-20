import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";
import type { AppState } from "../domain/types";
import { seed } from "../domain/seed";
const KEY = "writepath-demo-v1";
type Store = {
  state: AppState;
  update: (fn: (s: AppState) => AppState) => void;
  toast: (message: string) => void;
  reset: () => void;
};
const Context = createContext<Store>(null!);
export function Provider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => {
    try {
      const saved: AppState | null = JSON.parse(
        localStorage.getItem(KEY) || "null",
      );
      if (saved?.schema !== 1) return seed();

      return {
        ...saved,
        questions: saved.questions.map((question) => ({
          ...question,
          source: question.source.replace(
            /^(Đề (?:và dữ liệu )?tự biên soạn) · WritePath$/,
            "$1",
          ),
        })),
      };
    } catch {
      return seed();
    }
  });
  const [message, setMessage] = useState("");
  function toast(text: string) {
    setMessage(text);
    window.setTimeout(() => setMessage(""), 4500);
  }
  function update(fn: (s: AppState) => AppState) {
    setState((prev) => {
      try {
        const next = fn(prev);
        localStorage.setItem(KEY, JSON.stringify(next));
        return next;
      } catch (e) {
        setTimeout(
          () =>
            toast(
              e instanceof Error
                ? e.message
                : "Không thể lưu dữ liệu trên trình duyệt.",
            ),
          0,
        );
        return prev;
      }
    });
  }
  return (
    <Context.Provider
      value={{
        state,
        update,
        toast,
        reset: () => {
          const s = seed();
          localStorage.setItem(KEY, JSON.stringify(s));
          setState(s);
          toast("Đã khôi phục dữ liệu demo.");
        },
      }}
    >
      {children}
      {message && (
        <div className="toast" role="status">
          {message}
          <button aria-label="Đóng thông báo" onClick={() => setMessage("")}>
            ×
          </button>
        </div>
      )}
    </Context.Provider>
  );
}
export const useStore = () => useContext(Context);
