import { useEffect, useState } from "react";
import { TrendingUp, TrendingDown, Wallet, Zap, Users, Target } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { format } from "date-fns";

interface DashboardData {
  settings: any;
  monthIncome: number;
  monthExpense: number;
  monthSavings: number;
  totalInvested: number;
  totalCurrentInvest: number;
  investGain: number;
  activeHustles: number;
  ideaHustles: number;
  totalFollowers: number;
  completedGoals: number;
  totalGoals: number;
  last6MonthsChart: { month: string; income: number; expense: number }[];
}

function fmt(n: number, c = "$") {
  if (n >= 1000000000) return `${c}${(n / 1000000000).toFixed(2)}B`;
  if (n >= 1000000) return `${c}${(n / 1000000).toFixed(2)}M`;
  if (n >= 1000) return `${c}${(n / 1000).toFixed(1)}K`;
  return `${c}${n.toFixed(0)}`;
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard/summary")
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-full">
      <div className="w-5 h-5 rounded-full border-2 border-[#C4A7A7] border-t-transparent animate-spin" />
    </div>
  );

  const s = data?.settings;
  const currency = s?.currency || "$";
  const yearsLeft = Math.max(0, (s?.retirementAge || 30) - (s?.age || 25));
  const targetAmount = s?.targetAmount || 1000000;
  const currentNetWorth = s?.currentNetWorth || 0;
  const progressPct = targetAmount > 0 ? Math.min(100, (currentNetWorth / targetAmount) * 100) : 0;

  const chartData = (data?.last6MonthsChart || []).map(d => ({
    ...d,
    month: d.month ? format(new Date(d.month + "-01"), "MMM") : "",
  }));

  return (
    <div className="p-8 space-y-6 max-w-[960px]">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold" style={{ fontFamily: "'Playfair Display', serif" }}>
            Good morning, {s?.name || "Jane"}
          </h1>
          <p className="text-xs text-[#8A8A8A] mt-1">{format(new Date(), "EEEE, MMMM d, yyyy")}</p>
        </div>
        <div className="text-right">
          <p className="text-[11px] text-[#8A8A8A] uppercase tracking-wider">Retire in</p>
          <p className="text-3xl font-semibold mt-0.5" style={{ fontFamily: "'Playfair Display', serif" }}>
            {yearsLeft} <span className="text-base font-normal text-[#8A8A8A]">years</span>
          </p>
        </div>
      </div>

      {/* Retirement Progress */}
      <div className="bg-white rounded-xl border border-[#ECECEC] p-5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-[11px] text-[#8A8A8A] uppercase tracking-wider">Retirement fund</p>
            <p className="text-lg font-semibold mt-0.5" style={{ fontFamily: "'DM Mono', monospace" }}>
              {fmt(currentNetWorth, currency)} <span className="text-xs font-normal text-[#B0B0B0]">/ {fmt(targetAmount, currency)}</span>
            </p>
          </div>
          <p className="text-sm font-medium text-[#8A8A8A]">{progressPct.toFixed(1)}%</p>
        </div>
        <div className="h-1.5 rounded-full bg-[#F0F0F0]">
          <div className="h-full rounded-full bg-[#C4A7A7] transition-all duration-1000" style={{ width: `${progressPct}%` }} />
        </div>
        <p className="text-[11px] text-[#B0B0B0] mt-2 text-right">
          {fmt(Math.max(0, targetAmount - currentNetWorth), currency)} remaining
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Monthly income", value: fmt(data?.monthIncome || 0, currency), icon: TrendingUp },
          { label: "Monthly expenses", value: fmt(data?.monthExpense || 0, currency), icon: TrendingDown },
          { label: "Savings", value: fmt(data?.monthSavings || 0, currency), icon: Wallet },
          { label: "Portfolio", value: fmt(data?.totalCurrentInvest || 0, currency), icon: TrendingUp },
        ].map(stat => (
          <div key={stat.label} className="bg-white rounded-xl border border-[#ECECEC] p-4">
            <div className="flex items-center gap-2 mb-3">
              <stat.icon size={14} className="text-[#B0B0B0]" />
              <span className="text-[11px] text-[#8A8A8A]">{stat.label}</span>
            </div>
            <p className="text-lg font-semibold" style={{ fontFamily: "'DM Mono', monospace" }}>{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-4">
        {/* Chart */}
        <div className="col-span-2 bg-white rounded-xl border border-[#ECECEC] p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium" style={{ fontFamily: "'Playfair Display', serif" }}>Income vs Expenses</h3>
            <span className="text-[11px] text-[#B0B0B0]">Last 6 months</span>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="incomeG" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#C4A7A7" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#C4A7A7" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="expenseG" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1A1A1A" stopOpacity={0.08} />
                  <stop offset="95%" stopColor="#1A1A1A" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F0" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#B0B0B0" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#B0B0B0" }} axisLine={false} tickLine={false} tickFormatter={v => v >= 1000 ? `${v/1000}K` : v} />
              <Tooltip contentStyle={{ background: "#fff", border: "1px solid #ECECEC", borderRadius: "8px", fontSize: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }} />
              <Area type="monotone" dataKey="income" stroke="#C4A7A7" strokeWidth={1.5} fill="url(#incomeG)" name="Income" />
              <Area type="monotone" dataKey="expense" stroke="#1A1A1A" strokeWidth={1.5} fill="url(#expenseG)" name="Expense" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Quick Stats */}
        <div className="space-y-4">
          {[
            { label: "Side hustles", value: data?.activeHustles || 0, sub: `active, ${data?.ideaHustles || 0} in pipeline`, icon: Zap },
            { label: "Followers", value: (data?.totalFollowers || 0) >= 1000 ? `${((data?.totalFollowers || 0) / 1000).toFixed(1)}K` : (data?.totalFollowers || 0), sub: "across platforms", icon: Users },
            { label: "Goals", value: `${data?.completedGoals || 0}/${data?.totalGoals || 0}`, sub: "completed", icon: Target },
          ].map(item => (
            <div key={item.label} className="bg-white rounded-xl border border-[#ECECEC] p-4">
              <div className="flex items-center gap-2 mb-2">
                <item.icon size={13} className="text-[#B0B0B0]" />
                <span className="text-[11px] text-[#8A8A8A]">{item.label}</span>
              </div>
              <p className="text-xl font-semibold" style={{ fontFamily: "'DM Mono', monospace" }}>{item.value}</p>
              <p className="text-[11px] text-[#B0B0B0] mt-0.5">{item.sub}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
