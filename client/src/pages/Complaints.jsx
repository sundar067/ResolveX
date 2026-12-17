import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Trash2,
  UserPlus,
  RefreshCw,
  X,
  ClipboardList,
  CalendarDays,
} from "lucide-react";

import { Link, useLocation } from "react-router-dom";
import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import StatusBadge from "../components/StatusBadge";

export default function Complaints() {
  const { user } = useAuth();
  const location = useLocation();

  const [items, setItems] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [overdueOnly, setOverdueOnly] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState(location.state?.created ? "Complaint submitted." : "");
  const [assigning, setAssigning] = useState(null);
  const [editing, setEditing] = useState(null);
  async function saveEdit(e) {
    e.preventDefault();
    try { await api.put(`/complaints/${editing._id}`, {title: editing.title, description: editing.description, category: editing.category, priority: editing.priority}); setEditing(null); setMessage("Complaint updated."); await load(); } catch (err) { setError(getErrorMessage(err)); }
  }

  async function load() {
    try {
      const [listResponse, employeeResponse] = await Promise.all([
        api.get("/complaints"),
        user.role === "admin"
          ? api.get("/users/employees")
          : Promise.resolve({ data: { employees: [] } }),
      ]);

      setItems(listResponse.data.complaints);
      setEmployees(employeeResponse.data.employees);
      setError("");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(
    () =>
      items.filter((item) => {
        const matchesSearch = `${item.title} ${item.description}`
          .toLowerCase()
          .includes(search.toLowerCase());

        return matchesSearch && (status === "All" || item.status === status) && (!overdueOnly || item.serviceWindow?.overdue);
      }),
    [items, search, status, overdueOnly],
  );

  async function assign(id, employeeId) {
    if (!employeeId) return;

    try {
      await api.patch(`/complaints/${id}/assign`, {
        employeeId,
      });

      setAssigning(null);
      setMessage("Complaint assigned successfully.");
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function remove(id) {
    if (!window.confirm("Delete this complaint? This action cannot be undone."))
      return;

    try {
      await api.delete(`/complaints/${id}`);

      setItems((current) => current.filter((item) => item._id !== id));

      setMessage("Complaint deleted.");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <div className="space-y-6">
      <div className="queue-strip">
        <span><strong>{items.length}</strong> in your queue</span>
        <span><strong>{items.filter(item => item.serviceWindow?.overdue).length}</strong> past target</span>
        <button type="button" className="queue-toggle" aria-pressed={overdueOnly} onClick={() => setOverdueOnly(value => !value)}>{overdueOnly ? "Show all windows" : "Show past target only"}</button>
      </div>
      {editing && <form onSubmit={saveEdit} className="rounded-xl border bg-white p-5 space-y-3">
        <h2 className="font-bold">Edit complaint</h2>
        <label className="block">Title<input className="block w-full border rounded p-2" required minLength={4} maxLength={100} value={editing.title} onChange={e=>setEditing({...editing,title:e.target.value})}/></label>
        <label className="block">Description<textarea className="block w-full border rounded p-2" required minLength={10} maxLength={1200} value={editing.description} onChange={e=>setEditing({...editing,description:e.target.value})}/></label>
        <label>Category <select value={editing.category} onChange={e=>setEditing({...editing,category:e.target.value})}>{["Technical","Facilities","Account","Other"].map(v=><option key={v}>{v}</option>)}</select></label>{" "}
        <label>Priority <select value={editing.priority} onChange={e=>setEditing({...editing,priority:e.target.value})}>{["Low","Medium","High"].map(v=><option key={v}>{v}</option>)}</select></label>
        <div><button className="bg-blue-700 text-white rounded px-4 py-2">Save changes</button> <button type="button" onClick={()=>setEditing(null)}>Cancel</button></div>
      </form>}
      {/* PAGE HEADING */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">
            Workspace
          </span>

          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
            Complaints
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            {user.role === "admin"
              ? "Review and manage all submitted complaints."
              : user.role === "employee"
                ? "Work through the complaints assigned to you."
                : "Track the requests you have submitted."}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm sm:self-auto">
          <ClipboardList size={17} className="text-blue-700" />
          <span className="text-sm font-semibold text-slate-700">
            {filtered.length}{" "}
            {filtered.length === 1 ? "Complaint" : "Complaints"}
          </span>
        </div>
      </div>

      {/* ALERT MESSAGES */}
      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          <span>{error}</span>
          <button
            onClick={() => setError("")}
            className="rounded-lg p-1 transition hover:bg-red-100"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {message && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
          <span>{message}</span>
          <button
            onClick={() => setMessage("")}
            className="rounded-lg p-1 transition hover:bg-emerald-100"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* COMPLAINTS PANEL */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* PANEL HEADER */}
        <div className="border-b border-slate-100 px-5 py-5 sm:px-6">
          <h2 className="text-lg font-bold text-slate-900">All complaints</h2>
          <p className="mt-1 text-sm text-slate-500">
            View and manage complaint records.
          </p>
        </div>

        {/* SEARCH AND FILTER TOOLBAR */}
        <div className="flex flex-col gap-3 border-b border-slate-100 bg-slate-50/70 p-4 sm:flex-row sm:items-center sm:px-6">
          <div className="relative min-w-0 flex-1">
            <Search
              size={18}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search complaints"
              placeholder="Search complaints..."
              className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
            />
          </div>

          <div className="flex gap-2">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="h-11 min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 sm:w-40 sm:flex-none"
            >
              <option>All</option>
              <option>Pending</option>
              <option>In Progress</option>
              <option>Resolved</option>
            </select>

            <button
              onClick={load}
              title="Refresh"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
            >
              <RefreshCw size={17} />
            </button>
          </div>
        </div>

        {/* TABLE OR EMPTY STATE */}
        {filtered.length === 0 ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center px-5 py-12 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <ClipboardList size={29} />
            </div>

            <h3 className="mt-5 text-base font-bold text-slate-800">
              No matching complaints
            </h3>

            <p className="mt-2 max-w-sm text-sm text-slate-500">
              Try another search or filter to find the complaints you are
              looking for.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="responsive-queue w-full min-w-[850px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/80">
                  <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                    Complaint
                  </th>

                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                    Category
                  </th>

                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                    Priority
                  </th>

                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                    Status
                  </th>

                  {user.role !== "user" && (
                    <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                      Reported by
                    </th>
                  )}

                  {user.role === "admin" && (
                    <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                      Assigned to
                    </th>
                  )}

                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                    Created
                  </th>

                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filtered.map((item) => (
                  <tr key={item._id} className="transition hover:bg-blue-50/30">
                    {/* COMPLAINT DETAILS */}
                    <td className="max-w-[260px] px-6 py-5">
                      <Link className="block truncate text-sm font-bold text-blue-800 hover:underline" to={`/complaints/${item._id}`}>{item.title}</Link>

                      <small className="mt-1 block line-clamp-2 text-xs leading-5 text-slate-500">
                        {item.description}
                      </small>
                    </td>

                    {/* CATEGORY */}
                    <td data-label="Category" className="px-5 py-5">
                      <span className="inline-flex rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-600">
                        {item.category}
                      </span>
                    </td>

                    {/* PRIORITY */}
                    <td data-label="Priority" className="px-5 py-5">
                      <span
                        className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-bold capitalize priority priority-${item.priority.toLowerCase()}`}
                      >
                        {item.priority}
                      </span>
                    </td>

                    {/* STATUS */}
                    <td data-label="Status" className="px-5 py-5">
                      <StatusBadge status={item.status} />
                      {item.serviceWindow?.overdue && <span className="mt-1 block text-xs font-semibold text-red-700">Past target</span>}
                    </td>

                    {/* REPORTED BY */}
                    {user.role !== "user" && (
                      <td data-label="Reporter" className="px-5 py-5 text-sm font-medium text-slate-600">
                        {item.createdBy?.name || "—"}
                      </td>
                    )}

                    {/* ASSIGNED TO */}
                    {user.role === "admin" && (
                      <td data-label="Assigned to" className="px-5 py-5">
                        {assigning === item._id ? (
                          <div className="flex items-center gap-2">
                            <select
                              aria-label={`Assign ${item.title}`}
                              defaultValue=""
                              onChange={(e) => assign(item._id, e.target.value)}
                              className="max-w-[150px] rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs outline-none focus:border-blue-500"
                            >
                              <option value="" disabled>
                                Select employee
                              </option>

                              {employees.map((employee) => (
                                <option value={employee._id} key={employee._id}>
                                  {employee.name}
                                </option>
                              ))}
                            </select>

                            <button
                              className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-100"
                              onClick={() => setAssigning(null)}
                            >
                              <X size={14} />
                            </button>
                          </div>
                        ) : (
                          <button
                            className="inline-flex items-center gap-2 rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:border-blue-300 hover:bg-blue-100"
                            onClick={() => setAssigning(item._id)}
                          >
                            <UserPlus size={14} />
                            {item.assignedTo?.name || "Assign"}
                          </button>
                        )}
                      </td>
                    )}

                    {/* CREATED DATE */}
                    <td data-label="Created" className="whitespace-nowrap px-5 py-5">
                      <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                        <CalendarDays size={14} />
                        {new Date(item.createdAt).toLocaleDateString()}
                      </div>
                    </td>

                    {/* ACTION */}
                    <td data-label="Actions" className="px-5 py-5">
                      {(user.role === "admin" || (user.role === "user" && item.status === "Pending")) ? (
                        <div className="flex items-center gap-2"><button className="text-blue-700 text-xs font-semibold" onClick={() => {setEditing({...item}); window.scrollTo(0,0);}}>Edit</button><button
                          className="rounded-lg p-2.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                          onClick={() => remove(item._id)}
                          title="Delete"
                        >
                          <Trash2 size={17} />
                        </button></div>
                      ) : (
                        <span className="text-sm text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TABLE FOOTER */}
        {filtered.length > 0 && (
          <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-4 sm:px-6">
            <p className="text-xs font-medium text-slate-500">
              Showing {filtered.length} of {items.length} complaints
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
