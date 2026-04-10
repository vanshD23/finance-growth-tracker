import { useEffect, useState } from "react";
import { Plus, Trash2, Check } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

interface Goal { id: number; title: string; targetAmount: number; currentAmount: number; deadline?: string; status: string; category: string; color: string; notes?: string; }

const CATEGORIES = ["financial", "business", "personal", "social", "health", "education"];

function fmt(n: number, c = "$") { if (n >= 1000000) return `${c}${(n / 1000000).toFixed(2)}M`; if (n >= 1000) return `${c}${(n / 1000).toFixed(1)}K`; return `${c}${n.toFixed(0)}`; }

export default function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [open, setOpen] = useState(false);
  const [progressOpen, setProgressOpen] = useState(false);
  const [selected, setSelected] = useState<Goal | null>(null);
  const [currency, setCurrency] = useState("$");
  const [addAmt, setAddAmt] = useState("");
  const [form, setForm] = useState({ title: "", targetAmount: "", currentAmount: "0", deadline: "", status: "in_progress", category: "financial", color: "#C4A7A7", notes: "" });

  useEffect(() => { loadData(); fetch("/api/settings").then(r => r.json()).then(s => setCurrency(s.currency || "$")); }, []);
  const loadData = () => fetch("/api/goals").then(r => r.json()).then(setGoals);

  const save = async () => {
    if (!form.title) return;
    await fetch("/api/goals", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, targetAmount: parseFloat(form.targetAmount || "0"), currentAmount: parseFloat(form.currentAmount || "0") }) });
    setOpen(false); setForm({ title: "", targetAmount: "", currentAmount: "0", deadline: "", status: "in_progress", category: "financial", color: "#C4A7A7", notes: "" }); loadData();
  };

  const addProgress = async () => {
    if (!selected) return;
    const newAmt = (selected.currentAmount || 0) + parseFloat(addAmt || "0");
    await fetch(`/api/goals/${selected.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ currentAmount: newAmt, status: newAmt >= selected.targetAmount ? "completed" : "in_progress" }) });
    setProgressOpen(false); setAddAmt(""); loadData();
  };

  const complete = async (id: number) => { await fetch(`/api/goals/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "completed" }) }); loadData(); };
  const del = async (id: number) => { await fetch(`/api/goals/${id}`, { method: "DELETE" }); loadData(); };

  const active = goals.filter(g => g.status !== "completed");
  const completed = goals.filter(g => g.status === "completed");

  return (
    <div className="p-8 space-y-6 max-w-[720px]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold" style={{ fontFamily: "'Playfair Display', serif" }}>Goals</h1>
          <p className="text-xs text-[#8A8A8A] mt-0.5">{active.length} active, {completed.length} completed</p>
        </div>
        <button onClick={() => setOpen(true)} className="flex items-center gap-1.5 text-xs font-medium bg-[#1A1A1A] text-white px-4 py-2 rounded-lg"><Plus size={14} /> Add goal</button>
      </div>

      {active.length > 0 && <div className="space-y-3">
        <p className="text-[11px] text-[#8A8A8A] uppercase tracking-wider">In progress</p>
        {active.map(g => {
          const pct = g.targetAmount > 0 ? Math.min(100, (g.currentAmount / g.targetAmount) * 100) : 0;
          return (
            <div key={g.id} className="bg-white rounded-xl border border-[#ECECEC] p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="text-sm font-medium">{g.title}</p>
                  <p className="text-[11px] text-[#B0B0B0] capitalize">{g.category}{g.deadline ? ` / due ${g.deadline}` : ""}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => { setSelected(g); setProgressOpen(true); }} className="text-[11px] px-2 py-1 rounded bg-[#F5F5F3] text-[#6A6A6A] hover:bg-[#ECECEC]">+ Update</button>
                  <button onClick={() => complete(g.id)} className="text-[#B0B0B0] hover:text-[#1A1A1A]"><Check size={14} /></button>
                  <button onClick={() => del(g.id)} className="text-[#B0B0B0] hover:text-[#1A1A1A]"><Trash2 size={13} /></button>
                </div>
              </div>
              {g.targetAmount > 0 && <div>
                <div className="flex justify-between text-[11px] text-[#8A8A8A] mb-1.5">
                  <span style={{ fontFamily: "'DM Mono', monospace" }}>{fmt(g.currentAmount || 0, currency)}</span>
                  <span>{pct.toFixed(0)}% of {fmt(g.targetAmount, currency)}</span>
                </div>
                <div className="h-1.5 rounded-full bg-[#F0F0F0]"><div className="h-full rounded-full bg-[#C4A7A7] transition-all" style={{ width: `${pct}%` }} /></div>
              </div>}
              {g.notes && <p className="text-[11px] text-[#B0B0B0] mt-3 pt-3 border-t border-[#ECECEC]">{g.notes}</p>}
            </div>
          );
        })}
      </div>}

      {completed.length > 0 && <div className="space-y-2">
        <p className="text-[11px] text-[#8A8A8A] uppercase tracking-wider">Completed</p>
        {completed.map(g => (
          <div key={g.id} className="flex items-center gap-3 py-3 px-4 rounded-xl bg-white border border-[#ECECEC]">
            <Check size={14} className="text-[#C4A7A7]" />
            <p className="text-sm text-[#8A8A8A] line-through flex-1">{g.title}</p>
            <button onClick={() => del(g.id)} className="text-[#B0B0B0] hover:text-[#1A1A1A]"><Trash2 size={13} /></button>
          </div>
        ))}
      </div>}

      {goals.length === 0 && <div className="text-center py-20"><p className="text-xs text-[#B0B0B0]">No goals set yet. What are you working toward?</p></div>}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-xl border-[#ECECEC]">
          <DialogHeader><DialogTitle style={{ fontFamily: "'Playfair Display', serif" }}>Add goal</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-2">
            <div><Label className="text-[11px] text-[#8A8A8A] mb-1 block">Title</Label><Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className="rounded-lg" placeholder="e.g. Emergency fund $10K" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label className="text-[11px] text-[#8A8A8A] mb-1 block">Category</Label><Select value={form.category} onValueChange={v => setForm(f => ({ ...f, category: v }))}><SelectTrigger className="rounded-lg"><SelectValue /></SelectTrigger><SelectContent>{CATEGORIES.map(c => <SelectItem key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</SelectItem>)}</SelectContent></Select></div>
              <div><Label className="text-[11px] text-[#8A8A8A] mb-1 block">Deadline</Label><Input type="date" value={form.deadline} onChange={e => setForm(f => ({ ...f, deadline: e.target.value }))} className="rounded-lg" /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label className="text-[11px] text-[#8A8A8A] mb-1 block">Target ({currency})</Label><Input type="number" value={form.targetAmount} onChange={e => setForm(f => ({ ...f, targetAmount: e.target.value }))} className="rounded-lg" placeholder="0" /></div>
              <div><Label className="text-[11px] text-[#8A8A8A] mb-1 block">Current ({currency})</Label><Input type="number" value={form.currentAmount} onChange={e => setForm(f => ({ ...f, currentAmount: e.target.value }))} className="rounded-lg" placeholder="0" /></div>
            </div>
            <div><Label className="text-[11px] text-[#8A8A8A] mb-1 block">Notes</Label><Textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} className="rounded-lg text-sm" rows={2} /></div>
            <button onClick={save} className="w-full bg-[#1A1A1A] text-white py-2.5 rounded-lg text-xs font-medium">Set goal</button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={progressOpen} onOpenChange={setProgressOpen}>
        <DialogContent className="rounded-xl border-[#ECECEC]">
          <DialogHeader><DialogTitle style={{ fontFamily: "'Playfair Display', serif" }}>Update progress</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-2">
            <p className="text-sm text-[#8A8A8A]">{selected?.title}</p>
            <div><Label className="text-[11px] text-[#8A8A8A] mb-1 block">Amount to add ({currency})</Label><Input type="number" value={addAmt} onChange={e => setAddAmt(e.target.value)} className="rounded-lg" placeholder="0" /></div>
            <button onClick={addProgress} className="w-full bg-[#1A1A1A] text-white py-2.5 rounded-lg text-xs font-medium">Update</button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
