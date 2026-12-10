import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/useAuth";

const activeItems = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/projects", label: "My Projects" },
];

const comingSoon = [
  "Create Virtual World",
  "Simulation Studio",
  "AI Assistant",
  "Scenario Comparison",
  "History",
  "Team",
  "Settings",
];

const linkClass = ({ isActive }) =>
  `block rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive ? "bg-blue-600 text-white" : "text-slate-700 hover:bg-blue-50"
  }`;

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="flex min-h-screen bg-blue-50/60">
      <aside className="hidden w-64 shrink-0 flex-col border-r bg-white p-4 md:flex">
        <div className="mb-6 px-2">
          <h1 className="text-xl font-bold text-blue-700">MirrorWorld</h1>
          <p className="text-xs text-slate-500">Test in Virtual World</p>
        </div>

        <nav className="space-y-1">
          {activeItems.map((item) => (
            <NavLink key={item.to} to={item.to} className={linkClass}>
              {item.label}
            </NavLink>
          ))}
          {comingSoon.map((label) => (
            <div
              key={label}
              className="flex cursor-not-allowed items-center justify-between rounded-lg px-3 py-2 text-sm text-slate-400"
            >
              {label}
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] uppercase">
                Soon
              </span>
            </div>
          ))}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b bg-white px-4 py-3 md:px-6">
          <div className="flex gap-3 md:hidden">
            {activeItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `text-sm font-medium ${isActive ? "text-blue-700" : "text-slate-600"}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
          <div className="hidden text-sm text-slate-500 md:block">
            Role: <span className="font-medium text-slate-700">{user.role}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-slate-700">{user.name}</span>
            <button
              onClick={handleLogout}
              className="rounded-lg border px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
            >
              Logout
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}