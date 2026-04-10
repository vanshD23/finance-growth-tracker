import { useEffect, useState } from "react";
import { Plus, Trash2, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";

interface Transaction {
  id: number; type: "income" | "expense"; category: string; amount: number; date: string; notes?: string;
}

const INCOME_CATS = ["Salary", "Freelance", "Rental", "Investments", "Content Creation", "Side Hustle", "Other"];
const EXPENSE_CATS = ["Food", "Transport", "Shopping", "Entertainment", "Health", "Bills", "Education", "Rent", "Other"];
const PIE_COLORS = ["#C4A7A7", "#1A1A1A", "#D8D0D0", "#8A8A8A", "#E8DEDE", "#B0B0B0", "#6A6A6A", "#F0EAEA"];

function fmt(n: number, c = "$") {
  if (n >= 1000000) return `${c}${(n / 1000000).toFixed(2)}M`;
  if (n >= 1000) return `${c}${(n / 1000).toFixed(1)}K`;
  return `${c}${n.toFixed(0)}`;
}

export default function IncomePage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [summary, setSummary] = useState<any>({});
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ type: "income", category: "", amount: "", date: new Date().toISOString().slice(0, 10), notes: "" });
  const [tab, setTab] = useState<"all" | "income" | "expense">("all");
  const [currency, setCurrency] = useState("$");

  useEffect(() => {
    loadData();
    fetch("/api/settings").then(r => r.json()).then(s => setCurrency(s.currency || "$"));
  }, []);

  const loadData = async () => {
    const [tx, sum] = await Promise.all([
      fetch("/api/transactions").then(r => r.json()),
      fetch("/api/transactions/summary").then(r => r.json()),
    ]);
    setTransactions(tx); setSummary(sum);
  };

  const save = async () => {
    if (!form.category || !form.amount) return;
    await fetch("/api/transactions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, amount: parseFloat(form.amount) }) });
    setOpen(false); setForm({ type: "income", category: "", amount: "", date: new Date().toISOString().slice(0, 10), notes: "" }); loadData();
  };

  const del = async (id: number) => { await fetch(`/api/transactions/${id}`, { method: "DELETE" }); loadData(); };

  const filtered = transactions.filter(t => tab === "all" || t.type === tab);
  const pieData = Object.entries(summary.categoryBreakdown || {}).map(([name, value]) => ({ name, value: value as number }));

  return (
    <div className="p-8 space-y-6 max-w-[960px]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold" style={{ fontFamily: "'Playfair Display', serif" }}>Income & Expenses</h1>
          <p className="text-xs text-[#8A8A8A] mt-0.5">Track where your money goes</p>
        </div>
        <button onClick={() => setOpen(true)} className="flex items-center gap-1.5 text-xs font-medium bg-[#1A1A1A] text-white px-4 py-2 rounded-lg">
          <Plus size={14} /> Add entry
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Income", value: summary.income || 0 },
          { label: "Expenses", value: summary.expense || 0 },
          { label: "Savings", value: summary.savings || 0 },
        ].map(item => (
          <div key={item.label} className="bg-white rounded-xl border border-[#ECECEC] p-4">
            <p className="text-[11px] text-[#8A8A8A]">This month's {item.label.toLowerCase()}</p>
            <p className="text-lg font-semibold mt-1" style={{ fontFamily: "'DM Mono', monospace" }}>{fmt(item.value, currency)}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-2 bg-white rounded-xl border border-[#ECECEC] p-5">
          <div className="flex gap-1 mb-4">
            {(["all", "income", "expense"] as const).map(t => (
              <button key={t} onClick={() => setTab(t)} className="px-3 py-1 rounded-md text-[12px] capitalize transition-colors" style={{
                background: tab === t ? "#1A1A1A" : "#F5F5F3",
                color: tab === t ? "#fff" : "#6A6A6A",
              }}>{t}</button>
            ))}
          </div>
          <div className="space-y-1 max-h-[320px] overflow-y-auto">
            {filtered.length === 0 && <p className="text-xs text-[#B0B0B0] text-center py-10">No transactions yet</p>}
            {filtered.map(t => (
              <div key={t.id} className="flex items-center justify-between py-2.5 px-3 rounded-lg group hover:bg-[#FAFAF8] transition-colors">
                <div className="flex items-center gap-3">
                  {t.type === "income" ? <ArrowUpRight size={14} className="text-[#8A8A8A]" /> : <ArrowDownRight size={14} className="text-[#8A8A8A]" />}
                  <div>
                    <p className="text-[13px] font-medium">{t.category}</p>
                    <p className="text-[11px] text-[#B0B0B0]">{t.date}{t.notes ? ` — ${t.notes}` : ""}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[13px] font-medium" style={{ fontFamily: "'DM Mono', monospace", color: t.type === "income" ? "#1A1A1A" : "#8A8A8A" }}>
                    {t.type === "income" ? "+" : "-"}{fmt(t.amount, currency)}
                  </span>
                  <button onClick={() => del(t.id)} className="opacity-0 group-hover:opacity-100 text-[#B0B0B0] hover:text-[#1A1A1A] transition-all">
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#ECECEC] p-5">
          <h3 className="text-xs font-medium text-[#8A8A8A] mb-3">By category</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={72} paddingAngle={2} dataKey="value" strokeWidth={0}>
                  {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v: number) => [fmt(v, currency), ""]} contentStyle={{ border: "1px solid #ECECEC", borderRadius: "8px", fontSize: "11px" }} />
                <Legend iconType="circle" iconSize={6} wrapperStyle={{ fontSize: "11px" }} />
              </PieChart>
            </ResponsiveContainer>
          ) : <p className="text-[11px] text-[#B0B0B0] text-center py-16">Add entries to see breakdown</p>}
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-xl border-[#ECECEC]">
          <DialogHeader><DialogTitle style={{ fontFamily: "'Playfair Display', serif" }}>Add transaction</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-2">
            <div className="flex gap-1">
              {["income", "expense"].map(t => (
                <button key={t} onClick={() => setForm(f => ({ ...f, type: t, category: "" }))} className="flex-1 py-2 rounded-lg text-xs font-medium capitalize" style={{
                  background: form.type === t ? "#1A1A1A" : "#F5F5F3", color: form.type === t ? "#fff" : "#6A6A6A",
                }}>{t}</button>
              ))}
            </div>
            <div><Label className="text-[11px] text-[#8A8A8A] mb-1 block">Category</Label>
              <Select value={form.category} onValueChange={v => setForm(f => ({ ...f, category: v }))}><SelectTrigger className="rounded-lg"><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>{(form.type === "income" ? INCOME_CATS : EXPENSE_CATS).map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></div>
            <div><Label className="text-[11px] text-[#8A8A8A] mb-1 block">Amount ({currency})</Label>
              <Input type="number" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} className="rounded-lg" placeholder="0" /></div>
            <div><Label className="text-[11px] text-[#8A8A8A] mb-1 block">Date</Label>
              <Input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} className="rounded-lg" /></div>
            <div><Label className="text-[11px] text-[#8A8A8A] mb-1 block">Notes</Label>
              <Input value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} className="rounded-lg" placeholder="Optional" /></div>
            <button onClick={save} className="w-full bg-[#1A1A1A] text-white py-2.5 rounded-lg text-xs font-medium">Save</button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
