import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Ticket,
  PlusCircle,
  LogOut,
  LifeBuoy,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const links = [
    {
      to: "/dashboard",
      label: "Overview",
      icon: LayoutDashboard,
    },
    {
      to: "/complaints",
      label: "Complaints",
      icon: Ticket,
    },
    {
      to: "/new-complaint",
      label: "New complaint",
      icon: PlusCircle,
    },
  ].filter(link => link.to !== "/new-complaint" || user?.role === "user");

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* FIXED TOP NAVBAR */}
      <header className="fixed inset-x-0 top-0 z-[100] h-[84px] border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur-md">
        <nav className="flex h-full w-full items-center justify-between">
          {/* LOGO - CENTERED ABOVE SIDEBAR */}
          <button
            type="button"
            onClick={() => navigate("/")}
            className="flex h-full w-[268px] shrink-0 items-center justify-center gap-3"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-700 text-white shadow-lg shadow-blue-700/20">
              <LifeBuoy size={25} />
            </div>

            <span className="text-2xl font-extrabold tracking-tight text-slate-900">
              Resolve<span className="text-blue-700">X</span>
            </span>
          </button>

          {/* NAVIGATION LINKS */}
          <div className="hidden flex-1 items-center justify-center gap-10 md:flex">
            <a
              href="/#home"
              className="text-sm font-semibold text-slate-600 transition hover:text-blue-700"
            >
              Home
            </a>

            <a
              href="/#about"
              className="text-sm font-semibold text-slate-600 transition hover:text-blue-700"
            >
              About
            </a>

            <a
              href="/#features"
              className="text-sm font-semibold text-slate-600 transition hover:text-blue-700"
            >
              Features
            </a>
          </div>

          {/* LOGGED-IN USER */}
          <div className="flex shrink-0 items-center gap-4 px-10">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-bold text-slate-800">
                {user?.name || "ResolveX User"}
              </p>
              <p className="text-xs capitalize text-slate-500">
                {user?.role || "User"}
              </p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-700/20 transition hover:bg-blue-800"
            >
              <LogOut size={17} />
              Logout
            </button>
          </div>
        </nav>
      </header>

      {/* EXISTING SIDEBAR + DASHBOARD */}
      <div className="app-shell pt-[84px]">
        {/* SIDEBAR - DESIGN UNCHANGED */}
        <aside className="sidebar">
          <div className="brand">
            <div className="brand-mark">
              <LifeBuoy size={22} />
            </div>

            <div>
              <strong>ResolveX</strong>
              <span>Issue management</span>
            </div>
          </div>

          <div className="side-label">WORKSPACE</div>

          <nav className="side-nav">
            {links.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `nav-link ${isActive ? "active" : ""}`
                }
              >
                <Icon size={18} />
                {label}
              </NavLink>
            ))}
          </nav>

          {/* USER PROFILE */}
          <div className="sidebar-bottom">
            <div className="profile-mini">
              <div className="avatar">
                {user?.name?.charAt(0)?.toUpperCase() || "U"}
              </div>

              <div className="profile-copy">
                <strong>{user?.name || "ResolveX User"}</strong>
                <span>{user?.role || "User"}</span>
              </div>
            </div>

            <button className="logout-button" onClick={handleLogout}>
              <LogOut size={17} />
              Sign out
            </button>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="main-area">
          <header className="topbar">
            <div>
              <span className="topbar-kicker">WORKSPACE</span>

              <strong>
                {user?.role === "admin"
                  ? "Administration"
                  : user?.role === "employee"
                    ? "My assigned work"
                    : "My requests"}
              </strong>
            </div>

            <div className="topbar-user">
              <span>{user?.name}</span>
            </div>
          </header>

          <div className="page-content">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
