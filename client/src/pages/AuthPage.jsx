import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, LifeBuoy, ShieldCheck, Users, X } from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../services/api";

export default function AuthPage({ mode = "login", onClose, onModeChange }) {
  const isRegister = mode === "register";
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [accessType, setAccessType] = useState("");

  // Close modal and return to Home
  function closeModal() {
    if (busy) return;

    if (onClose) {
      onClose();
    } else {
      navigate("/", { replace: true });
    }
  }

  // Escape key
  useEffect(() => {
    function handleEscape(event) {
      if (event.key === "Escape") {
        closeModal();
      }
    }

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [busy, onClose]);

  function change(event) {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  }

  // Normal Login / Registration
  async function submit(event) {
    event.preventDefault();

    setError("");
    setBusy(true);

    try {
      if (isRegister) {
        await register(form.name, form.email, form.password);
      } else {
        await login(form.email, form.password);
      }

      if (onClose) onClose();
      navigate("/dashboard");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  function chooseAccess(type) {
    setError("");
    setAccessType(type);
  }

  // Switch Login / Register inside modal
  function switchMode() {
    setError("");
    setAccessType("");

    if (onModeChange) {
      onModeChange(isRegister ? "login" : "register");
    } else {
      navigate("/", { replace: true });
      // Route-based fallback: Home can open the modal.
    }
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/60 px-4 py-6 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) {
          closeModal();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        className="relative my-auto w-full max-w-[440px] rounded-2xl border border-white/60 bg-white p-6 shadow-2xl shadow-slate-950/25 sm:p-8"
      >
        {/* CLOSE BUTTON */}
        <button
          type="button"
          onClick={closeModal}
          disabled={busy}
          aria-label="Close"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50"
        >
          <X size={20} />
        </button>

        {/* LOGO */}
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-700 text-white">
            <LifeBuoy size={23} />
          </div>

          <div>
            <p className="text-lg font-extrabold text-slate-900">
              Resolve<span className="text-blue-700">X</span>
            </p>

            <p className="text-xs text-slate-500">
              Issue management made simple
            </p>
          </div>
        </div>

        {/* HEADING */}
        <div className="mb-6">
          <p className="text-[10px] font-bold tracking-[2px] text-blue-700">
            {isRegister ? "CREATE YOUR ACCOUNT" : "WELCOME BACK"}
          </p>

          <h2
            id="auth-modal-title"
            className="mt-2 text-2xl font-bold tracking-tight text-slate-900"
          >
            {isRegister ? "Get started" : "Sign in to ResolveX"}
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            {isRegister
              ? "Create an account to submit and track requests."
              : "Use your account credentials. Your assigned role determines what you can access."}
          </p>
        </div>

        {/* ERROR */}
        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* QUICK ACCESS */}
        {!isRegister && (
          <div className="mb-5 space-y-3">
            <p className="text-[10px] font-bold tracking-wider text-slate-500">
              QUICK ACCESS
            </p>

            <div className="grid grid-cols-2 gap-3">
              {/* ADMIN LOGIN */}
              <button
                type="button"
                disabled={busy}
                aria-pressed={accessType === "admin"}
                onClick={() => chooseAccess("admin")}
                className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-3 text-xs font-bold transition ${
                  accessType === "admin"
                    ? "border-blue-400 bg-blue-50 text-blue-700"
                    : "border-slate-200 text-slate-700 hover:border-blue-400 hover:bg-blue-50"
                }`}
              >
                <ShieldCheck size={17} className="text-blue-600" />
                Admin Login
              </button>

              {/* EMPLOYEE DEMO */}
              <button
                type="button"
                disabled={busy}
                aria-pressed={accessType === "employee"}
                onClick={() => chooseAccess("employee")}
                className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-3 text-xs font-bold text-slate-700 transition hover:border-emerald-400 hover:bg-emerald-50 disabled:opacity-50"
              >
                <Users size={17} className="text-emerald-600" />
                Employee Login
              </button>
            </div>

            {accessType && <p className="text-xs text-slate-600">Use the {accessType} credentials configured by your workspace administrator.</p>}
            <div className="flex items-center gap-3 pt-1">
              <div className="h-px flex-1 bg-slate-200" />

              <span className="text-[9px] font-bold tracking-wider text-slate-400">
                ENTER YOUR CREDENTIALS
              </span>

              <div className="h-px flex-1 bg-slate-200" />
            </div>
          </div>
        )}

        {/* LOGIN / REGISTER FORM */}
        <form onSubmit={submit} className="space-y-4">
          {isRegister && (
            <label className="block">
              <span className="mb-2 block text-xs font-semibold text-slate-700">
                Full name
              </span>

              <input
                name="name"
                value={form.name}
                onChange={change}
                placeholder="Your name"
                minLength="2"
                maxLength="60"
                required
                className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
              />
            </label>
          )}

          <label className="block">
            <span className="mb-2 block text-xs font-semibold text-slate-700">
              Email address
            </span>

            <input
              type="email"
              name="email"
              value={form.email}
              onChange={change}
              placeholder="you@example.com"
              autoComplete="email"
              required
              className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-xs font-semibold text-slate-700">
              Password
            </span>

            <input
              type="password"
              name="password"
              value={form.password}
              onChange={change}
              placeholder="Enter your password"
              minLength="8"
              autoComplete={isRegister ? "new-password" : "current-password"}
              required
              className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
            />
          </label>

          <button
            type="submit"
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-700/20 transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy
              ? "Please wait..."
              : isRegister
                ? "Create account"
                : "Sign in"}

            <ArrowRight size={17} />
          </button>
        </form>

        {/* SWITCH MODE */}
        <p className="mt-5 text-center text-xs text-slate-500">
          {isRegister ? "Already have an account?" : "New to ResolveX?"}

          <button
            type="button"
            disabled={busy}
            onClick={switchMode}
            className="ml-1 font-bold text-blue-700 hover:underline"
          >
            {isRegister ? "Sign in" : "Create an account"}
          </button>
        </p>
      </div>
    </div>
  );
}
