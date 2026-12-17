import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  Send,
  FileText,
  Tag,
  Flag,
  MessageSquareText,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import api, { getErrorMessage } from "../services/api";

export default function NewComplaint() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "Technical",
    priority: "Medium",
  });

  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function change(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);

    try {
      await api.post("/complaints", form);
      navigate("/complaints", { state: { created: true } });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";

  const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

  return (
    <div className="mx-auto max-w-5xl pb-10">
      {/* Page Header */}
      <div className="mb-7">
        <Link
          to="/complaints"
          className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-600"
        >
          <ArrowLeft size={16} />
          Back to complaints
        </Link>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="mb-2 inline-block text-xs font-bold tracking-[0.16em] text-blue-600">
              NEW REQUEST
            </span>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Raise a complaint
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
              Tell us what happened. Provide the details below so we can
              understand your issue and get it to the right person.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start rounded-full border border-slate-200 bg-white px-3 py-2 sm:self-auto">
            <span className="h-2 w-2 rounded-full bg-green-500" />
            <span className="text-xs font-medium text-slate-600">
              Secure submission
            </span>
          </div>
        </div>
      </div>

      {/* Form Layout */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_270px]">
        {/* Main Form */}
        <form
          onSubmit={submit}
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
        >
          {/* Form Heading */}
          <div className="border-b border-slate-100 px-6 py-5 sm:px-8">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <FileText size={21} strokeWidth={1.8} />
              </div>

              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Complaint details
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Fields marked with * are required
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-6 px-6 py-6 sm:px-8">
            {/* Error Message */}
            {error && (
              <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                <p>{error}</p>
              </div>
            )}

            {/* Complaint Title */}
            <div>
              <label htmlFor="ticket-title" className={labelClass}>
                Complaint title <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <FileText
                  size={17}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="ticket-title" name="title"
                  value={form.title}
                  onChange={change}
                  placeholder="e.g. Unable to access my account"
                  minLength="4"
                  maxLength="100"
                  required
                  className={`${inputClass} pl-11`}
                />
              </div>

              <p className="mt-2 text-xs text-slate-400">
                Keep it short and describe the main issue.
              </p>
            </div>

            {/* Category and Priority */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="ticket-category" className={labelClass}>
                  <span className="inline-flex items-center gap-2">
                    <Tag size={15} className="text-slate-400" />
                    Category
                  </span>
                </label>

                <select
                  id="ticket-category" name="category"
                  value={form.category}
                  onChange={change}
                  className={inputClass}
                >
                  <option>Technical</option>
                  <option>Facilities</option>
                  <option>Account</option>
                  <option>Other</option>
                </select>
              </div>

              <div>
                <label htmlFor="ticket-priority" className={labelClass}>
                  <span className="inline-flex items-center gap-2">
                    <Flag size={15} className="text-slate-400" />
                    Priority
                  </span>
                </label>

                <select
                  id="ticket-priority" name="priority"
                  value={form.priority}
                  onChange={change}
                  className={inputClass}
                >
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                </select>
              </div>
            </div>

            {/* Description */}
            <div>
              <div className="mb-2 flex items-center justify-between gap-3">
                <label htmlFor="ticket-description" className="text-sm font-semibold text-slate-700">
                  <span className="inline-flex items-center gap-2">
                    <MessageSquareText size={16} className="text-slate-400" />
                    Description <span className="text-red-500">*</span>
                  </span>
                </label>

                <span className="text-xs text-slate-400">
                  {form.description.length}/1200
                </span>
              </div>

              <textarea
                id="ticket-description" name="description"
                value={form.description}
                onChange={change}
                placeholder="Describe your issue in detail. Include what happened, when it started, and any steps you have already tried..."
                rows="6"
                minLength="10"
                maxLength="1200"
                required
                className={`${inputClass} min-h-[150px] resize-y leading-6`}
              />

              <p className="mt-2 text-xs text-slate-400">
                Minimum 10 characters. Maximum 1200 characters.
              </p>
            </div>
          </div>

          {/* Form Footer */}
          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <Link
              to="/complaints"
              className="inline-flex items-center justify-center rounded-xl px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Submitting...
                </>
              ) : (
                <>
                  Submit complaint
                  <Send size={16} />
                </>
              )}
            </button>
          </div>
        </form>

        {/* Right Information Panel */}
        <aside className="space-y-4">
          {/* Information Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <MessageSquareText size={19} />
            </div>

            <h3 className="text-sm font-bold text-slate-900">How it works</h3>

            <p className="mt-1 text-xs leading-5 text-slate-500">
              Your complaint goes through a simple resolution process.
            </p>

            <div className="mt-5 space-y-5">
              <div className="flex gap-3">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-600">
                  1
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    Submit request
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Share the details of your issue.
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-600">
                  2
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    Review & assignment
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    The complaint is reviewed and assigned.
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-600">
                  3
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    Resolution
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Track progress until the issue is resolved.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Tips Card */}
          <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-5">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={18} className="text-blue-600" />
              <h3 className="text-sm font-bold text-slate-800">Helpful tips</h3>
            </div>

            <ul className="mt-4 space-y-3 text-xs leading-5 text-slate-600">
              <li className="flex gap-2">
                <span className="text-blue-600">•</span>
                Use a clear and specific title.
              </li>
              <li className="flex gap-2">
                <span className="text-blue-600">•</span>
                Explain the issue with relevant details.
              </li>
              <li className="flex gap-2">
                <span className="text-blue-600">•</span>
                Select the priority that best describes the urgency.
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
