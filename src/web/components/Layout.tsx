import { Link, useLocation } from "wouter";
import {
  LayoutDashboard, TrendingUp, Wallet, Zap, Camera,
  Target, CalendarDays, BarChart2, MessageCircle, Settings, Calendar,
  ChevronRight
} from "lucide-react";

const navItems = [
  { path: "/", icon: LayoutDashboard, label: "Dashboard" },
  { path: "/income", icon: Wallet, label: "Income & Expenses" },
  { path: "/investments", icon: TrendingUp, label: "Investments" },
  { path: "/hustles", icon: Zap, label: "Side Hustles" },
  { path: "/social", icon: Camera, label: "Social Media" },
  { path: "/content", icon: Calendar, label: "Content Calendar" },
  { path: "/goals", icon: Target, label: "Goals" },
  { path: "/calendar", icon: CalendarDays, label: "Calendar" },
  { path: "/reports", icon: BarChart2, label: "Reports" },
  { path: "/ava", icon: MessageCircle, label: "Ask Ava" },
  { path: "/settings", icon: Settings, label: "Settings" },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: "#FAFAF8" }}>
      <aside className="w-56 flex-shrink-0 flex flex-col bg-white border-r border-[#ECECEC]">
        <div className="px-5 py-5 border-b border-[#ECECEC]">
          <p className="text-sm font-semibold tracking-tight" style={{ fontFamily: "'Playfair Display', serif", color: "#1A1A1A" }}>
            retire at 30
          </p>
          <p className="text-[11px] text-[#8A8A8A] mt-0.5">personal finance</p>
        </div>

        <nav className="flex-1 px-3 py-3 space-y-0.5 overflow-y-auto">
          {navItems.map(({ path, icon: Icon, label }) => {
            const active = location === path;
            return (
              <Link
                key={path}
                href={path}
                className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors cursor-pointer"
                style={{
                  background: active ? "#F5F0F0" : "transparent",
                  color: active ? "#1A1A1A" : "#6A6A6A",
                  fontWeight: active ? 500 : 400,
                }}
              >
                <Icon size={15} strokeWidth={active ? 1.8 : 1.5} />
                <span className="flex-1">{label}</span>
                {active && <ChevronRight size={11} className="text-[#B0B0B0]" />}
              </Link>
            );
          })}
        </nav>

        <div className="px-5 py-4 border-t border-[#ECECEC]">
          <p className="text-[11px] text-[#B0B0B0]">Every dollar counts.</p>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
