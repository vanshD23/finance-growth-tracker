import { useEffect, useState } from "react";
import { Plus, Trash2, Check, Circle } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, parseISO, isToday } from "date-fns";

interface CalendarEvent { id: number; title: string; date: string; type: string; notes?: string; completed: number; }

const EVENT_TYPES: Record<string, string> = { personal: "Personal", business: "Business", financial: "Financial", content: "Content" };
const TYPE_DOTS: Record<string, string> = { personal: "#C4A7A7", business: "#1A1A1A", financial: "#8A8A8A", content: "#D8D0D0" };

export default function CalendarPage() {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(new Date());
  const [selDay, setSelDay] = useState<Date>(new Date());
  const [form, setForm] = useState({ title: "", date: new Date().toISOString().slice(0, 10), type: "personal", notes: "" });

  useEffect(() => { fetch("/api/calendar").then(r => r.json()).then(setEvents); }, []);
  const load = () => fetch("/api/calendar").then(r => r.json()).then(setEvents);

  const save = async () => {
    if (!form.title) return;
    await fetch("/api/calendar", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, completed: 0 }) });
    setOpen(false); setForm({ title: "", date: new Date().toISOString().slice(0, 10), type: "personal", notes: "" }); load();
  };

  const toggle = async (e: CalendarEvent) => { await fetch(`/api/calendar/${e.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ completed: e.completed ? 0 : 1 }) }); load(); };
  const del = async (id: number) => { await fetch(`/api/calendar/${id}`, { method: "DELETE" }); load(); };

  const days = eachDayOfInterval({ start: startOfMonth(month), end: endOfMonth(month) });
  const firstDow = startOfMonth(month).getDay();
  const dayEvents = events.filter(e => isSameDay(parseISO(e.date), selDay));
  const upcoming = events.filter(e => new Date(e.date) >= new Date() && !e.completed).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 8);

  return (
    <div className="p-8 space-y-6 max-w-[960px]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold" style={{ fontFamily: "'Playfair Display', serif" }}>Calendar</h1>
          <p className="text-xs text-[#8A8A8A] mt-0.5">Stay organized</p>
        </div>
        <button onClick={() => setOpen(true)} className="flex items-center gap-1.5 text-xs font-medium bg-[#1A1A1A] text-white px-4 py-2 rounded-lg"><Plus size={14} /> Add event</button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-2 bg-white rounded-xl border border-[#ECECEC] p-5">
          <div className="flex items-center justify-between mb-4">
            <button onClick={() => setMonth(m => new Date(m.getFullYear(), m.getMonth() - 1))} className="text-[#B0B0B0] text-lg px-2">&#8249;</button>
            <h3 className="text-sm font-medium" style={{ fontFamily: "'Playfair Display', serif" }}>{format(month, "MMMM yyyy")}</h3>
            <button onClick={() => setMonth(m => new Date(m.getFullYear(), m.getMonth() + 1))} className="text-[#B0B0B0] text-lg px-2">&#8250;</button>
          </div>
          <div className="grid grid-cols-7 gap-0.5 mb-1">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(d => <div key={d} className="text-center text-[10px] text-[#B0B0B0] py-1">{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-0.5">
            {Array(firstDow).fill(null).map((_, i) => <div key={`e${i}`} />)}
            {days.map(day => {
              const de = events.filter(e => isSameDay(parseISO(e.date), day));
              const today = isToday(day);
              const sel = isSameDay(day, selDay);
              return (
                <button key={day.toISOString()} onClick={() => setSelDay(day)} className="rounded-lg p-1.5 min-h-[48px] flex flex-col items-center transition-colors" style={{
                  background: sel ? "#1A1A1A" : today ? "#F5F0F0" : "transparent",
                }}>
                  <span className="text-[11px] font-medium" style={{ color: sel ? "#fff" : "#1A1A1A" }}>{format(day, "d")}</span>
                  <div className="flex gap-0.5 mt-0.5">
                    {de.slice(0, 3).map(e => <div key={e.id} className="w-1 h-1 rounded-full" style={{ background: sel ? "#C4A7A7" : TYPE_DOTS[e.type] || "#C4A7A7" }} />)}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-[#ECECEC] p-4">
            <h3 className="text-xs font-medium mb-3" style={{ fontFamily: "'Playfair Display', serif" }}>{format(selDay, "EEE, MMM d")}</h3>
            {dayEvents.length === 0 ? <p className="text-[11px] text-[#B0B0B0]">Nothing scheduled</p> : (
              <div className="space-y-2">
                {dayEvents.map(e => (
                  <div key={e.id} className="flex items-center gap-2 group">
                    <button onClick={() => toggle(e)}>{e.completed ? <Check size={13} className="text-[#C4A7A7]" /> : <Circle size={13} className="text-[#D8D8D8]" />}</button>
                    <div className="flex-1 min-w-0">
                      <span className="text-[12px] block" style={{ textDecoration: e.completed ? "line-through" : "none", color: e.completed ? "#B0B0B0" : "#1A1A1A" }}>{e.title}</span>
                      {e.notes && <span className="text-[10px] text-[#B0B0B0] block truncate">{e.notes}</span>}
                    </div>
                    <button onClick={() => del(e.id)} className="opacity-0 group-hover:opacity-100 text-[#B0B0B0]"><Trash2 size={12} /></button>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="bg-white rounded-xl border border-[#ECECEC] p-4">
            <h3 className="text-[11px] text-[#8A8A8A] uppercase tracking-wider mb-3">Upcoming</h3>
            <div className="space-y-2 max-h-52 overflow-y-auto">
              {upcoming.length === 0 ? <p className="text-[11px] text-[#B0B0B0]">Nothing upcoming</p> : upcoming.map(e => (
                <div key={e.id} className="flex items-start gap-2">
                  <div className="w-1 h-1 rounded-full mt-1.5 flex-shrink-0" style={{ background: TYPE_DOTS[e.type] || "#C4A7A7" }} />
                  <div>
                    <p className="text-[11px] font-medium">{e.title}</p>
                    <p className="text-[10px] text-[#B0B0B0]">{format(parseISO(e.date), "MMM d")}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-xl border-[#ECECEC]">
          <DialogHeader><DialogTitle style={{ fontFamily: "'Playfair Display', serif" }}>Add event</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-2">
            <div><Label className="text-[11px] text-[#8A8A8A] mb-1 block">Title</Label><Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className="rounded-lg" placeholder="401k contribution, brand call..." /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label className="text-[11px] text-[#8A8A8A] mb-1 block">Date</Label><Input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} className="rounded-lg" /></div>
              <div><Label className="text-[11px] text-[#8A8A8A] mb-1 block">Type</Label><Select value={form.type} onValueChange={v => setForm(f => ({ ...f, type: v }))}><SelectTrigger className="rounded-lg"><SelectValue /></SelectTrigger><SelectContent>{Object.entries(EVENT_TYPES).map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent></Select></div>
            </div>
            <div><Label className="text-[11px] text-[#8A8A8A] mb-1 block">Notes</Label><Input value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} className="rounded-lg" placeholder="Optional notes" /></div>
            <button onClick={save} className="w-full bg-[#1A1A1A] text-white py-2.5 rounded-lg text-xs font-medium">Add</button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
