import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";

interface Investment { id: number; name: string; type: string; amountInvested: number; currentValue: number; platform?: string; date: string; }

const TYPES = ["stocks", "crypto", "etf", "index_fund", "real_estate", "bonds", "retirement", "other"];
const TYPE_LABELS: Record<string, string> = { stocks: "Stocks", crypto: "Crypto", etf: "ETF", index_fund: "Index Fund", real_estate: "Real Estate", bonds: "Bonds", retirement: "401k / IRA", other: "Other" };
const PIE_COLORS = ["#C4A7A7", "#1A1A1A", "#D8D0D0", "#8A8A8A", "#E8DEDE", "#B0B0B0", "#6A6A6A"];

function fmt(n: number, c = "$") {
  if (n >= 1000000000) return `${c}${(n / 1000000000).toFixed(2)}B`;
  if (n >= 1000000) return `${c}${(n / 1000000).toFixed(2)}M`;
  if (n >= 1000) return `${c}${(n / 1000).toFixed(1)}K`;
  return `${c}${n.toFixed(0)}`;
}

export default function InvestmentsPage() {
  const [inv, setInv] = useState<Investment[]>([]);
  const [summary, setSummary] = useState<any>({});
  const [open, setOpen] = useState(false);
  const [currency, setCurrency] = useState("$");
  const [form, setForm] = useState({ name: "", type: "stocks", amountInvested: "", currentValue: "", platform: "", date: new Date().toISOString().slice(0, 10) });

  useEffect(() => { loadData(); fetch("/api/settings").then(r => r.json()).then(s => setCurrency(s.currency || "$")); }, []);

  const loadData = async () => {
    const [i, s] = await Promise.all([fetch("/api/investments").then(r => r.json()), fetch("/api/investments/summary").then(r => r.json())]);
    setInv(i); setSummary(s);
  };

  const save = async () => {
    if (!form.name || !form.amountInvested) return;
    await fetch("/api/investments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, amountInvested: parseFloat(form.amountInvested), currentValue: parseFloat(form.currentValue || form.amountInvested) }) });
    setOpen(false); setForm({ name: "", type: "stocks", amountInvested: "", currentValue: "", platform: "", date: new Date().toISOString().slice(0, 10) }); loadData();
  };

  const del = async (id: number) => { await fetch(`/api/investments/${id}`, { method: "DELETE" }); loadData(); };

  const pieData = Object.entries(summary.byType || {}).map(([type, val]: any) => ({ name: TYPE_LABELS[type] || type, value: val.current }));
  const gainPct = summary.totalInvested > 0 ? ((summary.gain || 0) / summary.totalInvested * 100) : 0;

  return (
    <div className="p-8 space-y-6 max-w-[960px]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold" style={{ fontFamily: "'Playfair Display', serif" }}>Investments</h1>
          <p className="text-xs text-[#8A8A8A] mt-0.5">Your portfolio at a glance</p>
        </div>
        <button onClick={() => setOpen(true)} className="flex items-center gap-1.5 text-xs font-medium bg-[#1A1A1A] text-white px-4 py-2 rounded-lg">
          <Plus size={14} /> Add investment
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Invested", value: fmt(summary.totalInvested || 0, currency) },
          { label: "Current value", value: fmt(summary.totalCurrent || 0, currency) },
          { label: "Returns", value: `${gainPct >= 0 ? "+" : ""}${gainPct.toFixed(1)}%`, sub: fmt(Math.abs(summary.gain || 0), currency) },
        ].map(item => (
          <div key={item.label} className="bg-white rounded-xl border border-[#ECECEC] p-4">
            <p className="text-[11px] text-[#8A8A8A]">{item.label}</p>
            <p className="text-lg font-semibold mt-1" style={{ fontFamily: "'DM Mono', monospace" }}>{item.value}</p>
            {(item as any).sub && <p className="text-[11px] text-[#B0B0B0] mt-0.5">{(item as any).sub}</p>}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-2 bg-white rounded-xl border border-[#ECECEC] p-5">
          <h3 className="text-xs font-medium text-[#8A8A8A] mb-4">Holdings</h3>
          <div className="space-y-1 max-h-[380px] overflow-y-auto">
            {inv.length === 0 && <p className="text-xs text-[#B0B0B0] text-center py-10">No investments yet</p>}
            {inv.map(item => {
              const gain = (item.currentValue || 0) - (item.amountInvested || 0);
              const pct = item.amountInvested > 0 ? (gain / item.amountInvested * 100) : 0;
              return (
                <div key={item.id} className="flex items-center justify-between py-2.5 px-3 rounded-lg group hover:bg-[#FAFAF8] transition-colors">
                  <div>
                    <p className="text-[13px] font-medium">{item.name}</p>
                    <p className="text-[11px] text-[#B0B0B0]">{TYPE_LABELS[item.type] || item.type}{item.platform ? ` / ${item.platform}` : ""}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-[13px] font-medium" style={{ fontFamily: "'DM Mono', monospace" }}>{fmt(item.currentValue || 0, currency)}</p>
                      <p className="text-[11px]" style={{ color: gain >= 0 ? "#1A1A1A" : "#D4534B" }}>
                        {gain >= 0 ? "+" : ""}{fmt(gain, currency)} ({pct >= 0 ? "+" : ""}{pct.toFixed(1)}%)
                      </p>
                    </div>
                    <button onClick={() => del(item.id)} className="opacity-0 group-hover:opacity-100 text-[#B0B0B0] hover:text-[#1A1A1A] transition-all"><Trash2 size={13} /></button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#ECECEC] p-5">
          <h3 className="text-xs font-medium text-[#8A8A8A] mb-3">Allocation</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart><Pie data={pieData} cx="50%" cy="45%" innerRadius={42} outerRadius={70} paddingAngle={2} dataKey="value" strokeWidth={0}>
                {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie><Tooltip formatter={(v: number) => [fmt(v, currency), ""]} contentStyle={{ border: "1px solid #ECECEC", borderRadius: "8px", fontSize: "11px" }} />
              <Legend iconType="circle" iconSize={6} wrapperStyle={{ fontSize: "11px" }} /></PieChart>
            </ResponsiveContainer>
          ) : <p className="text-[11px] text-[#B0B0B0] text-center py-16">Add investments to see allocation</p>}
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-xl border-[#ECECEC]">
          <DialogHeader><DialogTitle style={{ fontFamily: "'Playfair Display', serif" }}>Add investment</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-2">
            <div><Label className="text-[11px] text-[#8A8A8A] mb-1 block">Name</Label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="rounded-lg" placeholder="e.g. VOO S&P 500 ETF" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label className="text-[11px] text-[#8A8A8A] mb-1 block">Type</Label><Select value={form.type} onValueChange={v => setForm(f => ({ ...f, type: v }))}><SelectTrigger className="rounded-lg"><SelectValue /></SelectTrigger><SelectContent>{TYPES.map(t => <SelectItem key={t} value={t}>{TYPE_LABELS[t]}</SelectItem>)}</SelectContent></Select></div>
              <div><Label className="text-[11px] text-[#8A8A8A] mb-1 block">Platform</Label><Input value={form.platform} onChange={e => setForm(f => ({ ...f, platform: e.target.value }))} className="rounded-lg" placeholder="Fidelity, Schwab..." /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label className="text-[11px] text-[#8A8A8A] mb-1 block">Invested ({currency})</Label><Input type="number" value={form.amountInvested} onChange={e => setForm(f => ({ ...f, amountInvested: e.target.value }))} className="rounded-lg" placeholder="0" /></div>
              <div><Label className="text-[11px] text-[#8A8A8A] mb-1 block">Current value ({currency})</Label><Input type="number" value={form.currentValue} onChange={e => setForm(f => ({ ...f, currentValue: e.target.value }))} className="rounded-lg" placeholder="0" /></div>
            </div>
            <button onClick={save} className="w-full bg-[#1A1A1A] text-white py-2.5 rounded-lg text-xs font-medium">Add to portfolio</button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
