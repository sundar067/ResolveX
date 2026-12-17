import { useEffect, useState } from "react";
import { ArrowLeft, ArrowUpRight, CalendarClock, CheckCircle2, Clock3, FileText, UserRound } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api, { getErrorMessage } from "../services/api";
import StatusBadge from "../components/StatusBadge";

const date = value => new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
function duration(minutes) {
  if (minutes == null) return "Not recorded";
  if (minutes < 1) return "Under a minute";
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60), remaining = minutes % 60;
  return `${hours} hr${remaining ? ` ${remaining} min` : ""}`;
}

export default function ComplaintDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [ticket, setTicket] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const cancel = new AbortController();
    setTicket(null);
    setError("");
    setNotice("");
    api.get(`/complaints/${id}`, { signal: cancel.signal })
      .then(({ data }) => { if (!cancel.signal.aborted) setTicket(data.complaint); })
      .catch(err => { if (!cancel.signal.aborted) setError(getErrorMessage(err)); });
    return () => cancel.abort();
  }, [id]);

  async function changeStatus(status) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await api.patch(`/complaints/${id}/status`, { status });
      const { data } = await api.get(`/complaints/${id}`);
      setTicket(data.complaint);
      setNotice(`Status changed to ${status.toLowerCase()}.`);
    } catch (err) { setError(getErrorMessage(err)); }
    finally { setBusy(false); }
  }

  const actions = (user.role === "admin" || user.role === "employee") && ticket?.nextStatuses?.length
    ? ticket.nextStatuses.filter(status => status !== "In Progress" || ticket.assignedTo) : [];
  const history = ticket?.activity?.length ? ticket.activity : ticket ? [
    { type: "Created", actor: ticket.createdBy?.name || "Requester", detail: "Imported ticket; earlier activity was not recorded.", at: ticket.createdAt }
  ] : [];

  return (
    <div className="space-y-5">
      <Link to="/complaints" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:underline"><ArrowLeft size={17} /> Back to complaints</Link>
      {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</p>}
      {notice && <p role="status" className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">{notice}</p>}
      {!ticket && !error && <p role="status" className="rounded-xl border bg-white p-6">Loading ticket…</p>}
      {ticket && <>
        <header className="case-banner">
          <p className="case-kicker"><FileText size={15} /> Ticket #{ticket._id.slice(-6).toUpperCase()}</p>
          <h1>{ticket.title}</h1>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={ticket.status} />
            <span className="case-chip">{ticket.category}</span>
            <span className="case-chip">{ticket.priority} priority</span>
          </div>
        </header>
        <div className="grid gap-5 lg:grid-cols-[1fr_19rem]">
          <div className="space-y-5 min-w-0">
            <section className="case-panel"><h2>Reported issue</h2><p className="whitespace-pre-wrap break-words text-sm leading-7 text-slate-700">{ticket.description}</p></section>
            <section className="case-panel">
              <div className="flex justify-between items-baseline gap-3"><h2>Activity timeline</h2><span className="text-xs text-slate-500">{history.length} events</span></div>
              <ol className="case-timeline">
                {history.slice().reverse().map((entry, index) => <li key={`${entry.at}-${index}`}>
                  <time dateTime={entry.at}>{date(entry.at)}</time>
                  <strong>{entry.type}</strong>
                  <p>{entry.actor}{entry.detail ? ` · ${entry.detail}` : ""}</p>
                </li>)}
              </ol>
            </section>
          </div>
          <aside className="space-y-5 min-w-0">
            <section className="case-panel">
              <h2><CalendarClock size={19} /> Resolution target</h2>
              <p className={`text-lg font-bold ${ticket.serviceWindow.overdue ? "text-red-700" : "text-slate-900"}`}>{ticket.serviceWindow.overdue ? "Past target" : `${ticket.serviceWindow.targetHours}-hour window`}</p>
              <p className="mt-1 text-sm text-slate-600">Due {date(ticket.serviceWindow.dueAt)}</p>
              {ticket.status === "Resolved" && <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-emerald-700"><CheckCircle2 size={16} /> Time to resolve: {duration(ticket.serviceWindow.resolvedInMinutes)}</p>}
            </section>
            <section className="case-panel">
              <h2><UserRound size={19} /> Ownership</h2>
              <dl className="space-y-3 text-sm">
                <div><dt className="text-slate-500">Reported by</dt><dd className="font-semibold">{ticket.createdBy?.name || "Unknown"}</dd></div>
                <div><dt className="text-slate-500">Assigned to</dt><dd className="font-semibold">{ticket.assignedTo?.name || "Unassigned"}</dd></div>
              </dl>
            </section>
            {(actions.length > 0 || (user.role === "admin" && !ticket.assignedTo && ticket.status !== "Resolved")) && <section className="case-panel">
              <h2><Clock3 size={19} /> Next step</h2>
              {actions.map(status => <button key={status} disabled={busy} onClick={() => changeStatus(status)} className="mb-2 flex w-full items-center justify-between rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-left text-sm font-semibold text-blue-800 hover:bg-blue-100 disabled:opacity-50">{status === "Resolved" ? "Resolve ticket" : status === "In Progress" ? (ticket.status === "Resolved" ? "Reopen ticket" : "Start work") : "Return to pending"} <ArrowUpRight size={16}/></button>)}
              {!ticket.assignedTo && <Link to="/complaints" className="text-sm font-semibold text-blue-700 hover:underline">Assign an employee from the queue</Link>}
            </section>}
          </aside>
        </div>
      </>}
    </div>
  );
}
