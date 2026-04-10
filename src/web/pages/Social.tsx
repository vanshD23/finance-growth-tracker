import { useEffect, useState } from "react";
import { Plus, Trash2, Users, Heart, Eye, TrendingUp } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

interface SocialAccount { id: number; platform: string; handle: string; followers: number; following: number; posts: number; avgLikes: number; avgViews: number; }
interface Snapshot { id: number; date: string; followers: number; engagementRate: number; views: number; likes: number; }

const PLATFORMS = ["instagram", "youtube", "twitter", "tiktok", "linkedin", "pinterest", "threads"];

export default function SocialPage() {
  const [accounts, setAccounts] = useState<SocialAccount[]>([]);
  const [snapshots, setSnapshots] = useState<Record<number, Snapshot[]>>({});
  const [open, setOpen] = useState(false);
  const [snapOpen, setSnapOpen] = useState(false);
  const [selected, setSelected] = useState<SocialAccount | null>(null);
  const [form, setForm] = useState({ platform: "instagram", handle: "", followers: "", following: "", posts: "", avgLikes: "", avgViews: "" });
  const [snapForm, setSnapForm] = useState({ followers: "", engagementRate: "", views: "", likes: "", date: new Date().toISOString().slice(0, 10) });

  useEffect(() => { loadAccounts(); }, []);

  const loadAccounts = async () => {
    const accs = await fetch("/api/social").then(r => r.json());
    setAccounts(accs);
    const snaps: Record<number, Snapshot[]> = {};
    await Promise.all(accs.map(async (a: SocialAccount) => { snaps[a.id] = await fetch(`/api/social/${a.id}/snapshots`).then(r => r.json()); }));
    setSnapshots(snaps);
  };

  const save = async () => {
    if (!form.handle) return;
    await fetch("/api/social", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, followers: parseInt(form.followers || "0"), following: parseInt(form.following || "0"), posts: parseInt(form.posts || "0"), avgLikes: parseFloat(form.avgLikes || "0"), avgViews: parseFloat(form.avgViews || "0") }) });
    setOpen(false); setForm({ platform: "instagram", handle: "", followers: "", following: "", posts: "", avgLikes: "", avgViews: "" }); loadAccounts();
  };

  const addSnap = async () => {
    if (!selected) return;
    await fetch(`/api/social/${selected.id}/snapshots`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...snapForm, followers: parseInt(snapForm.followers || "0"), engagementRate: parseFloat(snapForm.engagementRate || "0"), views: parseFloat(snapForm.views || "0"), likes: parseFloat(snapForm.likes || "0") }) });
    await fetch(`/api/social/${selected.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ followers: parseInt(snapForm.followers || "0") }) });
    setSnapOpen(false); setSnapForm({ followers: "", engagementRate: "", views: "", likes: "", date: new Date().toISOString().slice(0, 10) }); loadAccounts();
  };

  const del = async (id: number) => { await fetch(`/api/social/${id}`, { method: "DELETE" }); loadAccounts(); };
  const totalFollowers = accounts.reduce((s, a) => s + (a.followers || 0), 0);
  const fmtN = (n: number) => n >= 1000000 ? `${(n / 1000000).toFixed(1)}M` : n >= 1000 ? `${(n / 1000).toFixed(1)}K` : String(n);

  return (
    <div className="p-8 space-y-6 max-w-[960px]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold" style={{ fontFamily: "'Playfair Display', serif" }}>Social Media</h1>
          <p className="text-xs text-[#8A8A8A] mt-0.5">Track audience growth</p>
        </div>
        <button onClick={() => setOpen(true)} className="flex items-center gap-1.5 text-xs font-medium bg-[#1A1A1A] text-white px-4 py-2 rounded-lg"><Plus size={14} /> Add platform</button>
      </div>

      {totalFollowers > 0 && (
        <div className="bg-white rounded-xl border border-[#ECECEC] p-4">
          <p className="text-[11px] text-[#8A8A8A]">Total audience across {accounts.length} platforms</p>
          <p className="text-2xl font-semibold mt-0.5" style={{ fontFamily: "'DM Mono', monospace" }}>{fmtN(totalFollowers)}</p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        {accounts.length === 0 && <div className="col-span-2 text-center py-16"><p className="text-xs text-[#B0B0B0]">Add your social platforms to start tracking</p></div>}
        {accounts.map(acc => {
          const snaps = (snapshots[acc.id] || []).sort((a, b) => a.date.localeCompare(b.date));
          const prev = snaps[snaps.length - 2];
          const latest = snaps[snaps.length - 1];
          const growth = latest && prev ? latest.followers - prev.followers : 0;
          return (
            <div key={acc.id} className="bg-white rounded-xl border border-[#ECECEC] p-5 group">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-sm font-medium capitalize">{acc.platform}</p>
                  <p className="text-[11px] text-[#B0B0B0]">@{acc.handle}</p>
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => { setSelected(acc); setSnapForm(f => ({ ...f, followers: String(acc.followers || ""), views: String(acc.avgViews || "") })); setSnapOpen(true); }} className="text-[11px] px-2 py-1 rounded bg-[#F5F5F3] text-[#6A6A6A]">Update</button>
                  <button onClick={() => del(acc.id)} className="text-[#B0B0B0] hover:text-[#1A1A1A]"><Trash2 size={13} /></button>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 mb-3">
                {[{ l: "Followers", v: fmtN(acc.followers || 0), i: Users }, { l: "Avg likes", v: fmtN(acc.avgLikes || 0), i: Heart }, { l: "Avg views", v: fmtN(acc.avgViews || 0), i: Eye }].map(s => (
                  <div key={s.l} className="text-center py-2 rounded-lg bg-[#FAFAF8]">
                    <p className="text-sm font-semibold" style={{ fontFamily: "'DM Mono', monospace" }}>{s.v}</p>
                    <p className="text-[10px] text-[#B0B0B0] mt-0.5">{s.l}</p>
                  </div>
                ))}
              </div>
              {growth !== 0 && <p className="text-[11px] text-[#8A8A8A] mb-2">{growth > 0 ? "+" : ""}{growth} since last update</p>}
              {snaps.length > 1 && (
                <ResponsiveContainer width="100%" height={60}>
                  <LineChart data={snaps} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}><XAxis dataKey="date" hide /><YAxis hide domain={['auto', 'auto']} />
                    <Line type="monotone" dataKey="followers" stroke="#C4A7A7" strokeWidth={1.5} dot={false} /></LineChart>
                </ResponsiveContainer>
              )}
              {snaps.length <= 1 && <p className="text-[10px] text-[#B0B0B0] text-center py-3">Update stats to see growth</p>}
            </div>
          );
        })}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-xl border-[#ECECEC]">
          <DialogHeader><DialogTitle style={{ fontFamily: "'Playfair Display', serif" }}>Add platform</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-2">
            <div><Label className="text-[11px] text-[#8A8A8A] mb-1 block">Platform</Label><Select value={form.platform} onValueChange={v => setForm(f => ({ ...f, platform: v }))}><SelectTrigger className="rounded-lg"><SelectValue /></SelectTrigger><SelectContent>{PLATFORMS.map(p => <SelectItem key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</SelectItem>)}</SelectContent></Select></div>
            <div><Label className="text-[11px] text-[#8A8A8A] mb-1 block">Handle</Label><Input value={form.handle} onChange={e => setForm(f => ({ ...f, handle: e.target.value }))} className="rounded-lg" placeholder="yourusername" /></div>
            <div className="grid grid-cols-3 gap-3">
              <div><Label className="text-[11px] text-[#8A8A8A] mb-1 block">Followers</Label><Input type="number" value={form.followers} onChange={e => setForm(f => ({ ...f, followers: e.target.value }))} className="rounded-lg" placeholder="0" /></div>
              <div><Label className="text-[11px] text-[#8A8A8A] mb-1 block">Avg likes</Label><Input type="number" value={form.avgLikes} onChange={e => setForm(f => ({ ...f, avgLikes: e.target.value }))} className="rounded-lg" placeholder="0" /></div>
              <div><Label className="text-[11px] text-[#8A8A8A] mb-1 block">Avg views</Label><Input type="number" value={form.avgViews} onChange={e => setForm(f => ({ ...f, avgViews: e.target.value }))} className="rounded-lg" placeholder="0" /></div>
            </div>
            <button onClick={save} className="w-full bg-[#1A1A1A] text-white py-2.5 rounded-lg text-xs font-medium">Add</button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={snapOpen} onOpenChange={setSnapOpen}>
        <DialogContent className="rounded-xl border-[#ECECEC]">
          <DialogHeader><DialogTitle style={{ fontFamily: "'Playfair Display', serif" }}>Update {selected?.platform} stats</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-2">
            <div className="grid grid-cols-2 gap-3">
              <div><Label className="text-[11px] text-[#8A8A8A] mb-1 block">Followers</Label><Input type="number" value={snapForm.followers} onChange={e => setSnapForm(f => ({ ...f, followers: e.target.value }))} className="rounded-lg" placeholder="0" /></div>
              <div><Label className="text-[11px] text-[#8A8A8A] mb-1 block">Engagement %</Label><Input type="number" step="0.1" value={snapForm.engagementRate} onChange={e => setSnapForm(f => ({ ...f, engagementRate: e.target.value }))} className="rounded-lg" placeholder="0" /></div>
              <div><Label className="text-[11px] text-[#8A8A8A] mb-1 block">Avg views</Label><Input type="number" value={snapForm.views} onChange={e => setSnapForm(f => ({ ...f, views: e.target.value }))} className="rounded-lg" placeholder="0" /></div>
              <div><Label className="text-[11px] text-[#8A8A8A] mb-1 block">Date</Label><Input type="date" value={snapForm.date} onChange={e => setSnapForm(f => ({ ...f, date: e.target.value }))} className="rounded-lg" /></div>
            </div>
            <button onClick={addSnap} className="w-full bg-[#1A1A1A] text-white py-2.5 rounded-lg text-xs font-medium">Save</button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
