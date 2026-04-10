import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

interface SideHustle { id: number; name: string; category: string; status: string; platform?: string; targetMonthly: number; notes?: string; color: string; }

const CATEGORIES = ["Content Creation", "Freelance", "E-commerce", "Rental", "Investments", "Consulting", "Courses", "Affiliate", "App/SaaS", "Other"];
const STATUS_LABELS: Record<string, string> = { active: "Active", paused: "Paused", idea: "Idea", completed: "Done" };

function fmt(n: number, c = "$") { if (n >= 1000000) return `${c}${(n / 1000000).toFixed(2)}M`; if (n >= 1000) return `${c}${(n / 1000).toFixed(1)}K`; return `${c}${n.toFixed(0)}`; }

export default function HustlesPage() {
  const [hustles, setHustles] = useState<SideHustle[]>([]);
  const [open, setOpen] = useState(false);
  const [currency, setCurrency] = useState("$");
  const [form, setForm] = useState({ name: "", category: "Content Creation", status: "active", platform: "", targetMonthly: "", notes: "", color: "#C4A7A7" });
  const [filter, setFilter] = useState("all");

  useEffect(() => { loadData(); fetch("/api/settings").then(r => r.json()).then(s => setCurrency(s.currency || "$")); }, []);
  const loadData = () => fetch("/api/side-hustles").then(r => r.json()).then(setHustles);

  const save = async () => {
    if (!form.name) return;
    await fetch("/api/side-hustles", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, targetMonthly: parseFloat(form.targetMonthly || "0") }) });
    setOpen(false); setForm({ name: "", category: "Content Creation", status: "active", platform: "", targetMonthly: "", notes: "", color: "#C4A7A7" }); loadData();
  };

  const del = async (id: number) => { await fetch(`/api/side-hustles/${id}`, { method: "DELETE" }); loadData(); };
  const updateStatus = async (id: number, status: string) => { await fetch(`/api/side-hustles/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) }); loadData(); };

  const filtered = filter === "all" ? hustles : hustles.filter(h => h.status === filter);
  const activeTotal = hustles.filter(h => h.status === "active").reduce((s, h) => s + (h.targetMonthly || 0), 0);

  return (
    <div className="p-8 space-y-6 max-w-[960px]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold" style={{ fontFamily: "'Playfair Display', serif" }}>Side Hustles</h1>
          <p className="text-xs text-[#8A8A8A] mt-0.5">Multiple income streams</p>
        </div>
        <button onClick={() => setOpen(true)} className="flex items-center gap-1.5 text-xs font-medium bg-[#1A1A1A] text-white px-4 py-2 rounded-lg"><Plus size={14} /> Add hustle</button>
      </div>

      <div className="grid grid-cols-4 gap-3">
        {(["all", "active", "idea", "paused"] as const).map(tab => {
          const count = tab === "all" ? hustles.length : hustles.filter(h => h.status === tab).length;
          return (
            <button key={tab} onClick={() => setFilter(tab)} className="rounded-xl p-4 text-left transition-colors" style={{
              background: filter === tab ? "#1A1A1A" : "#FFFFFF", color: filter === tab ? "#fff" : "#1A1A1A",
              border: "1px solid " + (filter === tab ? "#1A1A1A" : "#ECECEC"),
            }}>
              <p className="text-xl font-semibold" style={{ fontFamily: "'DM Mono', monospace" }}>{count}</p>
              <p className="text-[11px] capitalize mt-0.5" style={{ color: filter === tab ? "rgba(255,255,255,0.6)" : "#8A8A8A" }}>{tab === "all" ? "Total" : tab}</p>
            </button>
          );
        })}
      </div>

      {activeTotal > 0 && (
        <div className="bg-white rounded-xl border border-[#ECECEC] p-4">
          <p className="text-[11px] text-[#8A8A8A]">Monthly potential from active hustles</p>
          <p className="text-lg font-semibold mt-0.5" style={{ fontFamily: "'DM Mono', monospace" }}>{fmt(activeTotal, currency)}/mo</p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        {filtered.length === 0 && <div className="col-span-2 text-center py-16"><p className="text-xs text-[#B0B0B0]">No hustles here yet</p></div>}
        {filtered.map(h => (
          <div key={h.id} className="bg-white rounded-xl border border-[#ECECEC] p-5 group">
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="text-sm font-medium">{h.name}</p>
                <span className="text-[11px] px-2 py-0.5 rounded bg-[#F5F5F3] text-[#6A6A6A] inline-block mt-1">{STATUS_LABELS[h.status]}</span>
              </div>
              <button onClick={() => del(h.id)} className="opacity-0 group-hover:opacity-100 text-[#B0B0B0] hover:text-[#1A1A1A] transition-all"><Trash2 size={13} /></button>
            </div>
            <div className="space-y-1.5 text-[12px] text-[#8A8A8A]">
              <div className="flex justify-between"><span>Category</span><span className="text-[#1A1A1A]">{h.category}</span></div>
              {h.platform && <div className="flex justify-between"><span>Platform</span><span className="text-[#1A1A1A]">{h.platform}</span></div>}
              {h.targetMonthly > 0 && <div className="flex justify-between"><span>Target</span><span className="font-medium text-[#1A1A1A]" style={{ fontFamily: "'DM Mono', monospace" }}>{fmt(h.targetMonthly, currency)}/mo</span></div>}
            </div>
            {h.notes && <p className="text-[11px] text-[#B0B0B0] mt-3 pt-3 border-t border-[#ECECEC]">{h.notes}</p>}
            <div className="flex gap-1.5 mt-3 pt-3 border-t border-[#ECECEC]">
              {["active", "paused", "idea"].filter(s => s !== h.status).map(s => (
                <button key={s} onClick={() => updateStatus(h.id, s)} className="text-[11px] px-2 py-1 rounded bg-[#F5F5F3] text-[#6A6A6A] hover:bg-[#ECECEC] transition-colors capitalize">{s}</button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-xl border-[#ECECEC]">
          <DialogHeader><DialogTitle style={{ fontFamily: "'Playfair Display', serif" }}>Add side hustle</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-2">
            <div><Label className="text-[11px] text-[#8A8A8A] mb-1 block">Name</Label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="rounded-lg" placeholder="e.g. Brand collaborations" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label className="text-[11px] text-[#8A8A8A] mb-1 block">Category</Label><Select value={form.category} onValueChange={v => setForm(f => ({ ...f, category: v }))}><SelectTrigger className="rounded-lg"><SelectValue /></SelectTrigger><SelectContent>{CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></div>
              <div><Label className="text-[11px] text-[#8A8A8A] mb-1 block">Status</Label><Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v }))}><SelectTrigger className="rounded-lg"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="idea">Idea</SelectItem><SelectItem value="active">Active</SelectItem><SelectItem value="paused">Paused</SelectItem></SelectContent></Select></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label className="text-[11px] text-[#8A8A8A] mb-1 block">Platform</Label><Input value={form.platform} onChange={e => setForm(f => ({ ...f, platform: e.target.value }))} className="rounded-lg" placeholder="Instagram, Upwork..." /></div>
              <div><Label className="text-[11px] text-[#8A8A8A] mb-1 block">Monthly target ({currency})</Label><Input type="number" value={form.targetMonthly} onChange={e => setForm(f => ({ ...f, targetMonthly: e.target.value }))} className="rounded-lg" placeholder="0" /></div>
            </div>
            <div><Label className="text-[11px] text-[#8A8A8A] mb-1 block">Notes</Label><Textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} className="rounded-lg text-sm" rows={2} placeholder="Strategy, ideas..." /></div>
            <button onClick={save} className="w-full bg-[#1A1A1A] text-white py-2.5 rounded-lg text-xs font-medium">Save</button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
