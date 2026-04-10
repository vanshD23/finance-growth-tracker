import { useEffect, useState } from "react";
import { Save, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Settings {
  name: string;
  age: number;
  retirementAge: number;
  targetAmount: number;
  currency: string;
  currentNetWorth: number;
}

export default function SettingsPage() {
  const [form, setForm] = useState<Settings>({ name: "Jane", age: 25, retirementAge: 30, targetAmount: 1000000, currency: "$", currentNetWorth: 0 });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/settings").then(r => r.json()).then(s => setForm(f => ({ ...f, ...s })));
  }, []);

  const save = async () => {
    await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const yearsLeft = Math.max(0, form.retirementAge - form.age);
  const progress = form.currentNetWorth > 0 && form.targetAmount > 0 ? Math.min(100, (form.currentNetWorth / form.targetAmount) * 100) : 0;

  return (
    <div className="p-6 max-w-2xl space-y-6">
      <div>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.6rem", fontWeight: 600, color: "#1A1A1A" }}>Settings</h1>
        <p className="text-sm" style={{ color: "#8A8A8A" }}>Configure your retirement plan</p>
      </div>

      {/* Timeline Preview */}
      <div className="rounded-xl p-5" style={{ background: "#FFFFFF", border: "1px solid #ECECEC" }}>
        <p className="text-xs font-medium mb-1" style={{ color: "#8A8A8A", letterSpacing: "0.05em", textTransform: "uppercase" }}>Retirement timeline</p>
        <p style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.4rem", fontWeight: 600, color: "#1A1A1A" }}>
          {form.name} &middot; {yearsLeft} years to go
        </p>
        <p className="text-sm mt-1" style={{ color: "#8A8A8A" }}>
          Age {form.age} &rarr; {form.retirementAge} &middot; Target: {form.currency}{form.targetAmount >= 1000000 ? `${(form.targetAmount / 1000000).toFixed(2)}M` : `${(form.targetAmount / 1000).toFixed(0)}K`}
        </p>
        {progress > 0 && (
          <div className="mt-3">
            <div className="flex justify-between text-xs mb-1" style={{ color: "#8A8A8A" }}>
              <span>Progress</span>
              <span style={{ fontFamily: "'DM Mono', monospace" }}>{progress.toFixed(1)}%</span>
            </div>
            <div style={{ height: 4, borderRadius: 2, background: "#F5F5F3" }}>
              <div style={{ height: 4, borderRadius: 2, width: `${progress}%`, background: "#C4A7A7", transition: "width 0.3s" }} />
            </div>
          </div>
        )}
      </div>

      {/* Personal Info */}
      <div className="rounded-xl p-5 space-y-4" style={{ background: "#FFFFFF", border: "1px solid #ECECEC" }}>
        <h2 className="text-xs font-semibold" style={{ color: "#8A8A8A", letterSpacing: "0.05em", textTransform: "uppercase" }}>Personal</h2>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-xs mb-1.5 block" style={{ color: "#8A8A8A" }}>Your Name</Label>
            <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="rounded-lg" style={{ border: "1px solid #ECECEC", background: "#FAFAF8" }} placeholder="Jane" />
          </div>
          <div>
            <Label className="text-xs mb-1.5 block" style={{ color: "#8A8A8A" }}>Your Age</Label>
            <Input type="number" value={form.age} onChange={e => setForm(f => ({ ...f, age: parseInt(e.target.value) || 0 }))} className="rounded-lg" style={{ border: "1px solid #ECECEC", background: "#FAFAF8" }} />
          </div>
        </div>
      </div>

      {/* Retirement Goal */}
      <div className="rounded-xl p-5 space-y-4" style={{ background: "#FFFFFF", border: "1px solid #ECECEC" }}>
        <h2 className="text-xs font-semibold" style={{ color: "#8A8A8A", letterSpacing: "0.05em", textTransform: "uppercase" }}>Retirement Goal</h2>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-xs mb-1.5 block" style={{ color: "#8A8A8A" }}>Retire at Age</Label>
            <Input type="number" value={form.retirementAge} onChange={e => setForm(f => ({ ...f, retirementAge: parseInt(e.target.value) || 0 }))} className="rounded-lg" style={{ border: "1px solid #ECECEC", background: "#FAFAF8" }} />
          </div>
          <div>
            <Label className="text-xs mb-1.5 block" style={{ color: "#8A8A8A" }}>Currency</Label>
            <Select value={form.currency} onValueChange={v => setForm(f => ({ ...f, currency: v }))}>
              <SelectTrigger className="rounded-lg" style={{ border: "1px solid #ECECEC", background: "#FAFAF8" }}><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="$">USD (Dollar)</SelectItem>
                <SelectItem value="€">EUR (Euro)</SelectItem>
                <SelectItem value="£">GBP (Pound)</SelectItem>
                <SelectItem value="C$">CAD (Canadian Dollar)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-xs mb-1.5 block" style={{ color: "#8A8A8A" }}>Retirement Target ({form.currency})</Label>
            <Input type="number" value={form.targetAmount} onChange={e => setForm(f => ({ ...f, targetAmount: parseFloat(e.target.value) || 0 }))} className="rounded-lg" style={{ border: "1px solid #ECECEC", background: "#FAFAF8" }} placeholder="1000000" />
            <p className="text-xs mt-1" style={{ color: "#8A8A8A", fontFamily: "'DM Mono', monospace" }}>
              = {form.currency}{(form.targetAmount / 1000).toFixed(0)}K / {form.currency}{(form.targetAmount / 1000000).toFixed(2)}M
            </p>
          </div>
          <div>
            <Label className="text-xs mb-1.5 block" style={{ color: "#8A8A8A" }}>Current Net Worth ({form.currency})</Label>
            <Input type="number" value={form.currentNetWorth} onChange={e => setForm(f => ({ ...f, currentNetWorth: parseFloat(e.target.value) || 0 }))} className="rounded-lg" style={{ border: "1px solid #ECECEC", background: "#FAFAF8" }} placeholder="0" />
          </div>
        </div>
      </div>

      {/* Save */}
      <Button onClick={save} className="rounded-lg gap-2 w-full" style={{ background: saved ? "#3A3A3A" : "#1A1A1A", color: "#FFFFFF", border: "none", height: 42 }}>
        {saved ? <><Check size={15} /> Saved</> : <><Save size={15} /> Save Settings</>}
      </Button>
    </div>
  );
}
