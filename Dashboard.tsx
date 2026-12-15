import { useState } from "react";
import { BarChart3, Clock, Cpu, FileText, Layers3, Sparkles, Trash2 } from "lucide-react";
import { Alert, Button, Card, PageHeader } from "../components/ui";
import { clearActivity, getActivity } from "../lib/storage";
import { TOOL_LABEL } from "../data/tools";

export default function Dashboard() {
  const [items, setItems] = useState(getActivity());

  const totalWords = items.reduce((a, b) => a + b.words, 0);
  const toolsUsed = new Set(items.map((i) => i.tool)).size;
  const byTool = Object.entries(items.reduce<Record<string, number>>((m, i) => ((m[i.tool] = (m[i.tool] ?? 0) + 1), m), {})).sort((a, b) => b[1] - a[1]);
  const max = Math.max(1, ...byTool.map((b) => b[1]));

  const stat = (icon: React.ReactNode, label: string, value: string) => (
    <Card className="flex items-center gap-4">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand to-aqua text-white">{icon}</div>
      <div>
        <p className="text-2xl font-extrabold text-navy">{value}</p>
        <p className="text-sm text-ink">{label}</p>
      </div>
    </Card>
  );

  return (
    <div>
      <PageHeader icon={<BarChart3 className="h-7 w-7" />} title="Study Dashboard" desc="A simple summary of your activity on this device. No account or login needed." />
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <Alert kind="info">
          <b>Stored only in your browser.</b> This activity is saved in your browser’s local storage on this device. It is not sent to a server and is <b>not synchronised between devices</b>.
          Clearing your browser data will remove it.
        </Alert>

        <div className="grid gap-4 sm:grid-cols-3">
          {stat(<Sparkles className="h-6 w-6" />, "Total generations", items.length.toLocaleString())}
          {stat(<FileText className="h-6 w-6" />, "Source words processed", totalWords.toLocaleString())}
          {stat(<Layers3 className="h-6 w-6" />, "Different tools used", `${toolsUsed} / 8`)}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <h2 className="mb-4 text-lg font-bold text-navy">Tools you use most</h2>
            {byTool.length === 0 ? (
              <p className="text-sm text-ink">Nothing yet. Generate something with any tool and it will show up here.</p>
            ) : (
              <ul className="space-y-3">
                {byTool.map(([t, n]) => (
                  <li key={t}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span className="font-semibold text-navy">{TOOL_LABEL[t] ?? t}</span>
                      <span className="font-mono text-xs">{n}</span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-slate-200">
                      <div className="h-full rounded-full bg-gradient-to-r from-brand to-aqua" style={{ width: `${(n / max) * 100}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-navy">Recent activity</h2>
              {items.length > 0 && (
                <Button variant="ghost" size="sm" icon={<Trash2 className="h-4 w-4" />} onClick={() => { if (confirm("Clear all activity on this device?")) { clearActivity(); setItems([]); } }}>
                  Clear
                </Button>
              )}
            </div>
            {items.length === 0 ? (
              <p className="text-sm text-ink">No activity yet.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {items.slice(0, 10).map((a) => (
                  <li key={a.id} className="flex items-center gap-3 py-2.5 text-sm">
                    <Clock className="h-4 w-4 shrink-0 text-slate-400" />
                    <span className="flex-1">
                      <b className="text-navy">{TOOL_LABEL[a.tool] ?? a.tool}</b>
                      <span className="ml-2 font-mono text-xs text-slate-500">{a.words.toLocaleString()} words</span>
                    </span>
                    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${a.mode === "ai" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                      {a.mode === "ai" ? <Sparkles className="h-3 w-3" /> : <Cpu className="h-3 w-3" />} {a.mode === "ai" ? "AI" : "Local"}
                    </span>
                    <span className="w-28 text-right text-xs text-slate-500">{new Date(a.time).toLocaleString([], { dateStyle: "short", timeStyle: "short" })}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
