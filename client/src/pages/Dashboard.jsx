import { useEffect, useState } from "react";
import {
  ClipboardList,
  CircleDot,
  Clock3,
  CheckCircle2,
  ArrowUpRight,
  Plus,
  CalendarDays,
} from "lucide-react";

import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../services/api";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user } = useAuth();

  const [stats, setStats] = useState({
    total: 0,
    open: 0,
    inProgress: 0,
    resolved: 0,
  });

  const [recent, setRecent] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.get("/complaints/stats/summary"), api.get("/complaints")])
      .then(([statsResponse, listResponse]) => {
        setStats(statsResponse.data.stats);
        setRecent(listResponse.data.complaints.slice(0, 5));
      })
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  const cards = [
    {
      label: "Total complaints",
      value: stats.total,
      icon: ClipboardList,
      description: "All submitted records",
      iconBg: "bg-blue-50",
      iconColor: "text-blue-700",
    },
    {
      label: "Pending",
      value: stats.open,
      icon: CircleDot,
      description: "Awaiting attention",
      iconBg: "bg-orange-50",
      iconColor: "text-orange-600",
    },
    {
      label: "In progress",
      value: stats.inProgress,
      icon: Clock3,
      description: "Currently being handled",
      iconBg: "bg-purple-50",
      iconColor: "text-purple-600",
    },
    {
      label: "Resolved",
      value: stats.resolved,
      icon: CheckCircle2,
      description: "Successfully completed",
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
    },
  ];

  return (
    <div className="space-y-7">
      {/* WELCOME SECTION */}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">
            Overview
          </span>

          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
            Good to see you, {user?.name?.split(" ")[0]}.
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Here is what is happening with your complaints today.
          </p>
        </div>

        {user?.role === "user" && (
          <Link
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-700/20 transition hover:bg-blue-800 sm:self-auto"
            to="/new-complaint"
          >
            <Plus size={18} />
            New complaint
          </Link>
        )}
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      {/* STATISTICS CARDS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(
          ({ label, value, icon: Icon, description, iconBg, iconColor }) => (
            <div
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md"
              key={label}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-500">
                    {label}
                  </p>

                  <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
                    {value}
                  </h2>
                </div>

                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-lg ${iconBg} ${iconColor}`}
                >
                  <Icon size={19} strokeWidth={1.8} />
                </div>
              </div>

              <div className="mt-5 border-t border-slate-100 pt-3">
                <p className="text-xs font-medium text-slate-400">
                  {description}
                </p>
              </div>
            </div>
          ),
        )}
      </div>

      {/* RECENT COMPLAINTS */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* SECTION HEADER */}
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:px-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Recent complaints
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Your latest activity at a glance.
            </p>
          </div>

          <Link
            to="/complaints"
            className="inline-flex items-center gap-1.5 self-start text-sm font-bold text-blue-700 transition hover:text-blue-900 sm:self-auto"
          >
            View all
            <ArrowUpRight size={15} strokeWidth={1.8} />
          </Link>
        </div>

        {/* EMPTY STATE */}
        {recent.length === 0 ? (
          <div className="flex min-h-[280px] flex-col items-center justify-center px-5 py-12 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <ClipboardList size={27} strokeWidth={1.6} />
            </div>

            <h3 className="mt-5 text-base font-bold text-slate-800">
              No complaints yet
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              New complaints will appear here.
            </p>
          </div>
        ) : (
          /* COMPLAINTS TABLE */
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] border-collapse text-left">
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

                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                    Created
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {recent.map((item) => (
                  <tr key={item._id} className="transition hover:bg-blue-50/30">
                    {/* COMPLAINT */}
                    <td className="px-6 py-5">
                      <Link className="block max-w-[240px] truncate text-sm font-bold text-blue-800 hover:underline" to={`/complaints/${item._id}`}>{item.title}</Link>

                      <small className="mt-1 block text-xs font-medium text-slate-400">
                        #{item._id.slice(-6).toUpperCase()}
                      </small>
                    </td>

                    {/* CATEGORY */}
                    <td className="px-5 py-5">
                      <span className="inline-flex rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-600">
                        {item.category}
                      </span>
                    </td>

                    {/* PRIORITY */}
                    <td className="px-5 py-5">
                      <span
                        className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-bold capitalize priority priority-${item.priority.toLowerCase()}`}
                      >
                        {item.priority}
                      </span>
                    </td>

                    {/* STATUS */}
                    <td className="px-5 py-5">
                      <StatusBadge status={item.status} />
                    </td>

                    {/* CREATED DATE */}
                    <td className="whitespace-nowrap px-5 py-5">
                      <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                        <CalendarDays size={14} strokeWidth={1.7} />
                        {new Date(item.createdAt).toLocaleDateString()}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TABLE FOOTER */}
        {recent.length > 0 && (
          <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-4 sm:px-6">
            <p className="text-xs font-medium text-slate-500">
              Showing {recent.length} recent complaints
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
