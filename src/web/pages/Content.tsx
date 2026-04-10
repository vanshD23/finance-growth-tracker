import { useEffect, useState } from "react";
import { Plus, Trash2, Check } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, parseISO } from "date-fns";

interface ContentPost { id: number; platform: string; title: string; caption?: string; scheduledDate: string; status: string; type: string; }

const PLATFORMS = ["instagram", "youtube", "twitter", "tiktok", "linkedin", "threads"];
const STATUS_LABELS: Record<string, string> = { planned: "Planned", drafted: "Drafted", published: "Published", cancelled: "Cancelled" };

export default function ContentPage() {
  const [posts, setPosts] = useState<ContentPost[]>([]);
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(new Date());
  const [form, setForm] = useState({ platform: "instagram", title: "", caption: "", scheduledDate: new Date().toISOString().slice(0, 10), status: "planned", type: "post" });

  useEffect(() => { fetch("/api/content").then(r => r.json()).then(setPosts); }, []);
  const loadPosts = () => fetch("/api/content").then(r => r.json()).then(setPosts);

  const save = async () => {
    if (!form.title) return;
    await fetch("/api/content", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    setOpen(false); setForm({ platform: "instagram", title: "", caption: "", scheduledDate: new Date().toISOString().slice(0, 10), status: "planned", type: "post" }); loadPosts();
  };

  const updateStatus = async (id: number, status: string) => { await fetch(`/api/content/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) }); loadPosts(); };
  const del = async (id: number) => { await fetch(`/api/content/${id}`, { method: "DELETE" }); loadPosts(); };

  const days = eachDayOfInterval({ start: startOfMonth(month), end: endOfMonth(month) });
  const firstDow = startOfMonth(month).getDay();

  return (
    <div className="p-8 space-y-6 max-w-[960px]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold" style={{ fontFamily: "'Playfair Display', serif" }}>Content Calendar</h1>
          <p className="text-xs text-[#8A8A8A] mt-0.5">Plan and schedule content</p>
        </div>
        <button onClick={() => setOpen(true)} className="flex items-center gap-1.5 text-xs font-medium bg-[#1A1A1A] text-white px-4 py-2 rounded-lg"><Plus size={14} /> Add post</button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[{ l: "Published", c: posts.filter(p => p.status === "published").length }, { l: "Planned", c: posts.filter(p => p.status === "planned").length }, { l: "Drafted", c: posts.filter(p => p.status === "drafted").length }].map(s => (
          <div key={s.l} className="bg-white rounded-xl border border-[#ECECEC] p-4">
            <p className="text-[11px] text-[#8A8A8A]">{s.l}</p>
            <p className="text-xl font-semibold mt-1" style={{ fontFamily: "'DM Mono', monospace" }}>{s.c}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-5 gap-4">
        <div className="col-span-3 bg-white rounded-xl border border-[#ECECEC] p-5">
          <div className="flex items-center justify-between mb-4">
            <button onClick={() => setMonth(m => new Date(m.getFullYear(), m.getMonth() - 1))} className="text-[#B0B0B0] text-lg px-2">&#8249;</button>
            <h3 className="text-sm font-medium" style={{ fontFamily: "'Playfair Display', serif" }}>{format(month, "MMMM yyyy")}</h3>
            <button onClick={() => setMonth(m => new Date(m.getFullYear(), m.getMonth() + 1))} className="text-[#B0B0B0] text-lg px-2">&#8250;</button>
          </div>
          <div className="grid grid-cols-7 gap-0.5 mb-1">
            {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map(d => <div key={d} className="text-center text-[10px] text-[#B0B0B0] py-1">{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-0.5">
            {Array(firstDow).fill(null).map((_, i) => <div key={`e${i}`} />)}
            {days.map(day => {
              const dayPosts = posts.filter(p => isSameDay(parseISO(p.scheduledDate), day));
              const today = isSameDay(day, new Date());
              return (
                <div key={day.toISOString()} className="rounded-lg p-1.5 min-h-[40px]" style={{ background: today ? "#1A1A1A" : dayPosts.length > 0 ? "#F5F0F0" : "transparent" }}>
                  <p className="text-[11px] text-center font-medium" style={{ color: today ? "#fff" : "#1A1A1A" }}>{format(day, "d")}</p>
                  <div className="flex gap-0.5 justify-center mt-0.5">
                    {dayPosts.slice(0, 3).map(p => <div key={p.id} className="w-1 h-1 rounded-full" style={{ background: today ? "#C4A7A7" : "#C4A7A7" }} />)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="col-span-2 bg-white rounded-xl border border-[#ECECEC] p-5">
          <h3 className="text-xs font-medium text-[#8A8A8A] mb-3">Upcoming</h3>
          <div className="space-y-1 max-h-[320px] overflow-y-auto">
            {posts.filter(p => p.status !== "published").length === 0 && <p className="text-[11px] text-[#B0B0B0] text-center py-8">Nothing planned</p>}
            {posts.filter(p => p.status !== "published").slice(0, 12).map(p => (
              <div key={p.id} className="flex items-center gap-2 py-2 px-2 rounded-lg group hover:bg-[#FAFAF8] transition-colors">
                <div className="flex-1 min-w-0">
                  <p className="text-[12px] font-medium truncate">{p.title}</p>
                  <p className="text-[10px] text-[#B0B0B0]">{p.platform} / {p.scheduledDate}</p>
                </div>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#F5F5F3] text-[#8A8A8A] flex-shrink-0">{STATUS_LABELS[p.status]}</span>
                {p.status === "planned" && <button onClick={() => updateStatus(p.id, "published")} className="opacity-0 group-hover:opacity-100 text-[#B0B0B0]"><Check size={12} /></button>}
                <button onClick={() => del(p.id)} className="opacity-0 group-hover:opacity-100 text-[#B0B0B0]"><Trash2 size={12} /></button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-xl border-[#ECECEC]">
          <DialogHeader><DialogTitle style={{ fontFamily: "'Playfair Display', serif" }}>Add content</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-2">
            <div className="grid grid-cols-2 gap-3">
              <div><Label className="text-[11px] text-[#8A8A8A] mb-1 block">Platform</Label><Select value={form.platform} onValueChange={v => setForm(f => ({ ...f, platform: v }))}><SelectTrigger className="rounded-lg"><SelectValue /></SelectTrigger><SelectContent>{PLATFORMS.map(p => <SelectItem key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</SelectItem>)}</SelectContent></Select></div>
              <div><Label className="text-[11px] text-[#8A8A8A] mb-1 block">Type</Label><Select value={form.type} onValueChange={v => setForm(f => ({ ...f, type: v }))}><SelectTrigger className="rounded-lg"><SelectValue /></SelectTrigger><SelectContent>{["post", "reel", "story", "video", "thread"].map(t => <SelectItem key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</SelectItem>)}</SelectContent></Select></div>
            </div>
            <div><Label className="text-[11px] text-[#8A8A8A] mb-1 block">Title</Label><Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className="rounded-lg" placeholder="Post topic" /></div>
            <div><Label className="text-[11px] text-[#8A8A8A] mb-1 block">Caption</Label><Textarea value={form.caption} onChange={e => setForm(f => ({ ...f, caption: e.target.value }))} className="rounded-lg text-sm" rows={2} placeholder="Draft caption..." /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label className="text-[11px] text-[#8A8A8A] mb-1 block">Date</Label><Input type="date" value={form.scheduledDate} onChange={e => setForm(f => ({ ...f, scheduledDate: e.target.value }))} className="rounded-lg" /></div>
              <div><Label className="text-[11px] text-[#8A8A8A] mb-1 block">Status</Label><Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v }))}><SelectTrigger className="rounded-lg"><SelectValue /></SelectTrigger><SelectContent>{Object.entries(STATUS_LABELS).map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent></Select></div>
            </div>
            <button onClick={save} className="w-full bg-[#1A1A1A] text-white py-2.5 rounded-lg text-xs font-medium">Add</button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
