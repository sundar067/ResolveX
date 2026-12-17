import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LifeBuoy,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Clock3,
  Ticket,
  LayoutDashboard,
} from "lucide-react";

import AuthPage from "./AuthPage";

export default function Home() {
  const [authMode, setAuthMode] = useState(null);
  const navigate = useNavigate();

  const openLogin = () => setAuthMode("login");

  const features = [
    {
      icon: Ticket,
      title: "Simple Complaint Tracking",
      description:
        "Submit complaints and monitor their progress from one place.",
      color: "bg-blue-100 text-blue-700",
    },
    {
      icon: ShieldCheck,
      title: "Secure Role-Based Access",
      description: "Separate access for administrators, employees and users.",
      color: "bg-emerald-100 text-emerald-700",
    },
    {
      icon: Clock3,
      title: "Faster Resolution",
      description:
        "Track issue status and improve the complaint resolution process.",
      color: "bg-violet-100 text-violet-700",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* FIXED NAVBAR */}
      <header className="fixed inset-x-0 top-0 z-[90] w-full border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur-md">
        <nav className="mx-auto flex h-[84px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">
          {/* LOGO */}
          <button
            type="button"
            onClick={() => {
              navigate("/");
              window.scrollTo({
                top: 0,
                behavior: "smooth",
              });
            }}
            className="flex items-center gap-3"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-700 text-white shadow-lg shadow-blue-700/20">
              <LifeBuoy size={25} />
            </div>

            <span className="text-2xl font-extrabold tracking-tight">
              Resolve<span className="text-blue-700">X</span>
            </span>
          </button>

          {/* NAVIGATION LINKS */}
          <div className="hidden items-center gap-10 md:flex">
            <a
              href="#home"
              className="text-sm font-semibold text-slate-600 transition hover:text-blue-700"
            >
              Home
            </a>

            <a
              href="#about"
              className="text-sm font-semibold text-slate-600 transition hover:text-blue-700"
            >
              About
            </a>

            <a
              href="#features"
              className="text-sm font-semibold text-slate-600 transition hover:text-blue-700"
            >
              Features
            </a>
          </div>

          {/* AUTH BUTTONS */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={openLogin}
              className="rounded-xl border border-blue-700 px-5 py-3 text-sm font-bold text-blue-700 transition hover:bg-blue-50"
            >
              Login
            </button>

            <button
              type="button"
              onClick={openLogin}
              className="rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-700/20 transition hover:bg-blue-800"
            >
              Get Started
            </button>
          </div>
        </nav>
      </header>

      {/* MAIN CONTENT */}
      <main className="pt-[84px]">
        {/* HERO SECTION */}
        <section
          id="home"
          className="scroll-mt-[84px] overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50 to-violet-50"
        >
          <div className="mx-auto grid min-h-[680px] max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:px-10">
            {/* LEFT CONTENT */}
            <div>
              <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/70 px-5 py-3 text-xs font-bold tracking-wide text-blue-800">
                <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
                SERVICE DESK FOR SMALL TEAMS
              </div>

              <h1 className="max-w-2xl text-5xl font-extrabold leading-[1.12] tracking-tight text-slate-950 sm:text-6xl lg:text-[62px]">
                Give every issue{" "}
                <span className="bg-gradient-to-r from-blue-700 to-violet-700 bg-clip-text text-transparent">
                  a clear owner.
                </span>
              </h1>

              <p className="mt-7 max-w-xl text-lg leading-8 text-slate-600">
                Report an issue, assign someone to fix it, and see what happened at every step.
              </p>

              {/* GET STARTED OPENS LOGIN MODAL */}
              <button
                type="button"
                onClick={openLogin}
                className="mt-10 inline-flex items-center gap-3 rounded-xl bg-blue-700 px-8 py-5 text-sm font-bold text-white shadow-xl shadow-blue-700/20 transition hover:-translate-y-1 hover:bg-blue-800"
              >
                Get Started
                <ArrowRight size={19} />
              </button>

              <div className="mt-10 flex flex-wrap gap-x-7 gap-y-4">
                {["Role-based access", "Activity timeline", "Resolution targets"].map(
                  (item) => (
                    <div
                      key={item}
                      className="flex items-center gap-2 text-sm font-medium text-slate-600"
                    >
                      <CheckCircle2 size={19} className="text-emerald-600" />
                      {item}
                    </div>
                  ),
                )}
              </div>
            </div>

            <div className="hero-workspace" aria-label="Illustrative ticket workflow">
              <div className="hero-workspace-top">
                <span><LayoutDashboard size={17} /> WORKSPACE PREVIEW</span>
                <span className="hero-preview-label">EXAMPLE</span>
              </div>
              <div className="hero-workspace-main">
                <div className="hero-ticket-row">
                  <span className="hero-ticket-icon"><Ticket size={22} /></span>
                  <div><p>DEMO TICKET · RX-204</p><h2>Meeting room display</h2></div>
                </div>
                <div className="hero-ticket-meta">
                  <span><Clock3 size={14} /> 8-hour target</span>
                  <span><CheckCircle2 size={14} /> Assigned to Facilities</span>
                </div>
                <ol className="hero-ticket-flow">
                  <li><span>01</span><div><strong>Reported</strong><p>Requester shared the issue</p></div></li>
                  <li><span>02</span><div><strong>Assigned</strong><p>Admin found an owner</p></div></li>
                  <li><span>03</span><div><strong>In progress</strong><p>Employee started work</p></div></li>
                </ol>
              </div>
              <div className="hero-workspace-footer"><ShieldCheck size={16} /> One ticket. A record of every handoff.</div>
            </div>
          </div>
        </section>

        {/* ABOUT SECTION */}
        <section
          id="about"
          className="scroll-mt-[84px] bg-white px-5 py-24 sm:px-8"
        >
          <div className="mx-auto max-w-4xl text-center">
            <p className="text-xs font-extrabold tracking-[3px] text-blue-700">
              WHY RESOLVEX
            </p>

            <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Managing issues should be simple.
            </h2>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-slate-600">
              ResolveX provides a centralized platform where users can submit
              complaints, employees can manage assigned issues, and
              administrators can monitor the complete workflow.
            </p>
          </div>
        </section>

        {/* FEATURES SECTION */}
        <section
          id="features"
          className="scroll-mt-[84px] bg-slate-50 px-5 py-24 sm:px-8"
        >
          <div className="mx-auto max-w-7xl">
            <div className="text-center">
              <p className="text-xs font-extrabold tracking-[3px] text-blue-700">
                OUR FEATURES
              </p>

              <h2 className="mt-4 text-3xl font-extrabold sm:text-4xl">
                Everything you need to resolve issues
              </h2>

              <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-500">
                A simple and structured way to manage complaints from submission
                to resolution.
              </p>
            </div>

            <div className="mt-14 grid gap-7 md:grid-cols-3">
              {features.map((feature) => {
                const Icon = feature.icon;

                return (
                  <div
                    key={feature.title}
                    className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm transition hover:-translate-y-2 hover:shadow-xl"
                  >
                    <div
                      className={`flex h-14 w-14 items-center justify-center rounded-xl ${feature.color}`}
                    >
                      <Icon size={26} />
                    </div>

                    <h3 className="mt-6 text-lg font-bold">{feature.title}</h3>

                    <p className="mt-3 text-sm leading-7 text-slate-500">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="bg-[#111b3d] px-5 py-10 text-white sm:px-8">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 sm:flex-row">
            <div className="flex items-center gap-3">
              <LifeBuoy size={25} />

              <span className="text-xl font-extrabold">
                Resolve<span className="text-blue-400">X</span>
              </span>
            </div>

            <p className="text-center text-xs text-slate-400">
              © {new Date().getFullYear()} ResolveX. All rights reserved.
            </p>

            <button
              type="button"
              onClick={openLogin}
              className="text-sm font-semibold text-blue-300 hover:text-white"
            >
              Login to your account
            </button>
          </div>
        </footer>
      </main>

      {/* LOGIN / REGISTER MODAL */}
      {authMode && (
        <AuthPage
          mode={authMode}
          onClose={() => setAuthMode(null)}
          onModeChange={setAuthMode}
        />
      )}
    </div>
  );
}
