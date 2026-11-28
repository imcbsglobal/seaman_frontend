import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

const inputClass =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 pr-10 text-sm outline-none focus:border-tide focus:ring-2 focus:ring-tide/25 disabled:bg-slate-100";

// Password field that is hidden by default, with a show/hide eye button.
// Accepts the usual input props (name, value, onChange, required, disabled, autoComplete...).
export default function PasswordInput(props) {
  const [show, setShow] = useState(false);

  return (
    <div className="relative mt-1.5">
      <input {...props} type={show ? "text" : "password"} className={inputClass} />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        disabled={props.disabled}
        aria-label={show ? "Hide password" : "Show password"}
        className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-500 hover:text-slate-800 disabled:opacity-40"
      >
        {show ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  );
}