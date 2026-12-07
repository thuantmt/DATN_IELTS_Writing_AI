import { useRef, useState, type FormEvent } from "react";
import { Eye, EyeOff } from "lucide-react";
import { api, ApiError } from "../../shared/api/client";
import { useSession } from "../../shared/api/session";

const fields = [
  { name: "currentPassword", label: "Mật khẩu hiện tại", autoComplete: "current-password" },
  { name: "password", label: "Mật khẩu mới", autoComplete: "new-password" },
  { name: "confirmPassword", label: "Xác nhận mật khẩu mới", autoComplete: "new-password" },
] as const;
type PasswordFieldName = typeof fields[number]["name"];
type FieldErrors = Partial<Record<PasswordFieldName, string>>;

export function ChangePasswordForm() {
  const { completePasswordChange } = useSession();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    setError("");
    const form = event.currentTarget;
    const data = new FormData(form);
    const currentPassword = String(data.get("currentPassword") ?? "");
    const password = String(data.get("password") ?? "");
    const confirmPassword = String(data.get("confirmPassword") ?? "");
    const validation: FieldErrors = {};
    if (!currentPassword || currentPassword.length > 128) validation.currentPassword = "Hãy nhập mật khẩu hiện tại, tối đa 128 ký tự.";
    if (password.length < 8 || password.length > 128) validation.password = "Mật khẩu cần từ 8 đến 128 ký tự.";
    else if (password === currentPassword) validation.password = "Hãy chọn một mật khẩu khác.";
    if (!confirmPassword || confirmPassword !== password) validation.confirmPassword = "Nhập lại đúng mật khẩu mới.";
    const firstInvalid = fields.find(field => validation[field.name]);
    setErrors(validation);
    if (firstInvalid) {
      (form.elements.namedItem(firstInvalid.name) as HTMLInputElement).focus();
      return;
    }

    inFlight.current = true;
    setBusy(true);
    try {
      await api("/me/password", { method: "POST", body: { currentPassword, password, confirmPassword } });
      form.reset();
      completePasswordChange();
    } catch (failure) {
      const serverFields = failure instanceof ApiError ? failure.fields : undefined;
      const first = fields.find(field => serverFields?.[field.name]);
      if (first) {
        setErrors(serverFields ?? {});
        (form.elements.namedItem(first.name) as HTMLInputElement).focus();
      } else {
        setError(failure instanceof Error ? failure.message : "Chưa đổi được mật khẩu. Hãy thử lại.");
      }
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  return <section className="card account-security" aria-labelledby="change-password-title">
    <h2 id="change-password-title">Đổi mật khẩu</h2>
    <p>Đổi xong, bạn sẽ cần đăng nhập lại trên các thiết bị.</p>
    <form onSubmit={submit} noValidate>
      {fields.map(field => <PasswordField key={field.name} {...field} error={errors[field.name]}
        busy={busy} onEdit={() => setErrors(previous => ({ ...previous, [field.name]: undefined }))} />)}
      {error && <p className="notice warning" role="alert">{error}</p>}
      <button className="button" type="submit" disabled={busy}>{busy ? "Đang đổi mật khẩu…" : "Đổi mật khẩu"}</button>
    </form>
  </section>;
}

function PasswordField({ name, label, autoComplete, error, busy, onEdit }: typeof fields[number] & {
  error?: string;
  busy: boolean;
  onEdit: () => void;
}) {
  const [visible, setVisible] = useState(false);
  const id = "account-password-" + name;
  const errorId = id + "-error";
  const hintId = id + "-hint";
  return <div className="field account-password-field">
    <label htmlFor={id}>{label}</label>
    <div className="account-password-input">
      <input id={id} name={name} type={visible ? "text" : "password"} autoComplete={autoComplete}
        aria-invalid={error ? true : undefined} aria-describedby={error ? errorId : name === "password" ? hintId : undefined}
        required maxLength={128} readOnly={busy} onChange={onEdit} />
      <button className="icon-button" type="button" aria-label={(visible ? "Ẩn " : "Hiện ") + label.toLowerCase()}
        disabled={busy} onClick={() => setVisible(value => !value)}>
        {visible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
      </button>
    </div>
    {name === "password" && !error && <span id={hintId} className="muted">Từ 8 đến 128 ký tự.</span>}
    {error && <span id={errorId} className="account-password-error" role="alert">{error}</span>}
  </div>;
}
