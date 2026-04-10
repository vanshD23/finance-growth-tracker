import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";
import { subMonths, format } from "date-fns";

function fmt(n: number, c = "$") { if (n >= 1000000) return `${c}${(n / 1000000).toFixed(2)}M`; if (n >= 1000) return `${c}${(n / 1000).toFixed(1)}K`; return `${c}${n.toFixed(0)}`; }

export default function ReportsPage() {
  const [summaries, setSummaries] = useState<any[]>([]);
  const [currency, setCurrency] = useState("$");
  const [investSummary, setInvestSummary] = useState<any>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    const [settings, investRes] = await Promise.all([fetch("/api/settings").then(r => r.json()), fetch("/api/investments/summary").then(r => r.json())]);
    setCurrency(settings.currency || "$"); setInvestSummary(investRes);
    const months = Array.from({ length: 6 }, (_, i) => subMonths(new Date(), 5 - i).toISOString().slice(0, 7));
    const sums = await Promise.all(months.map(m => fetch(`/api/transactions/summary?month=${m}`).then(r => r.json())));
    setSummaries(sums.map((s, i) => ({ ...s, month: format(new Date(months[i] + "-01"), "MMM") }))); setLoading(false);
  };

  const curr = summaries[summaries.length - 1] || {};
  const prev = summaries[summaries.length - 2] || {};
  const incGrowth = prev.income > 0 ? ((curr.income - prev.income) / prev.income * 100) : 0;
  const savingsRate = curr.income > 0 ? (curr.savings / curr.income * 100) : 0;

  if (loading) return <div className="flex items-center justify-center h-full"><div className="w-5 h-5 rounded-full border-2 border-[#C4A7A7] border-t-transparent animate-spin" /></div>;

  return (
    <div className="p-8 space-y-6 max-w-[960px]">
      <div>
        <h1 className="text-xl font-semibold" style={{ fontFamily: "'Playfair Display', serif" }}>Reports</h1>
        <p className="text-xs text-[#8A8A8A] mt-0.5">Your financial overview</p>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          { l: "Income", v: fmt(curr.income || 0, currency), s: `${incGrowth >= 0 ? "+" : ""}${incGrowth.toFixed(1)}% MoM` },
          { l: "Savings", v: fmt(curr.savings || 0, currency), s: `${savingsRate.toFixed(0)}% rate` },
          { l: "Portfolio gain", v: fmt(investSummary.gain || 0, currency), s: `${(investSummary.gainPercent || 0).toFixed(1)}% return` },
          { l: "Expenses", v: fmt(curr.expense || 0, currency), s: "this month" },
        ].map(k => (
          <div key={k.l} className="bg-white rounded-xl border border-[#ECECEC] p-4">
            <p className="text-[11px] text-[#8A8A8A]">{k.l}</p>
            <p className="text-lg font-semibold mt-1" style={{ fontFamily: "'DM Mono', monospace" }}>{k.v}</p>
            <p className="text-[11px] text-[#B0B0B0] mt-0.5">{k.s}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-[#ECECEC] p-5">
        <h3 className="text-sm font-medium mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>Income vs Expenses</h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={summaries} barGap={4} margin={{ top: 0, right: 0, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F0" vertical={false} />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#B0B0B0" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: "#B0B0B0" }} axisLine={false} tickLine={false} tickFormatter={v => fmt(v, "")} />
            <Tooltip contentStyle={{ background: "#fff", border: "1px solid #ECECEC", borderRadius: "8px", fontSize: "12px" }} formatter={(v: number) => [fmt(v, currency), ""]} />
            <Bar dataKey="income" name="Income" fill="#C4A7A7" radius={[4, 4, 0, 0]} />
            <Bar dataKey="expense" name="Expenses" fill="#1A1A1A" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white rounded-xl border border-[#ECECEC] p-5">
        <h3 className="text-sm font-medium mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>Savings trend</h3>
        <ResponsiveContainer width="100%" height={160}>
          <AreaChart data={summaries} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#C4A7A7" stopOpacity={0.15} /><stop offset="95%" stopColor="#C4A7A7" stopOpacity={0} /></linearGradient></defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F0" />
            <XAxis dataKey="month" tick={{ fontSize: 10, fill: "#B0B0B0" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: "#B0B0B0" }} axisLine={false} tickLine={false} tickFormatter={v => fmt(v, "")} />
            <Tooltip contentStyle={{ background: "#fff", border: "1px solid #ECECEC", borderRadius: "8px", fontSize: "12px" }} formatter={(v: number) => [fmt(v, currency), "Savings"]} />
            <Area type="monotone" dataKey="savings" stroke="#C4A7A7" strokeWidth={1.5} fill="url(#sg)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
