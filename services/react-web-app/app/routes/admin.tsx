import { Link, useFetcher, useRevalidator } from "react-router";
import type { Route } from "./+types/admin";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Separator } from "~/components/ui/separator";
import { ViewModeToggle } from "~/components/view-mode-toggle";
import { LayoutDashboard, Star, Gift, Plus, RefreshCw } from "lucide-react";

const API_URL = process.env.VITE_PYTHON_FAST_API_CLIENT_URL ?? "http://localhost:8000";

interface Application {
  id: string;
  data: {
    applicant_name: string;
    applicant_email: string;
    job_title: string;
    department: string | null;
    status: string;
    applied_date: string;
    years_of_experience: number | null;
    skills: string[];
    location: string | null;
  };
}

export async function loader() {
  try {
    const res = await fetch(`${API_URL}/applications/`);
    if (!res.ok) return { applications: [] as Application[] };
    const applications = await res.json() as Application[];
    // Sort newest first
    applications.sort((a, b) => new Date(b.data.applied_date).getTime() - new Date(a.data.applied_date).getTime());
    return { applications };
  } catch {
    return { applications: [] as Application[] };
  }
}

export async function action({ request }: Route.ActionArgs) {
  const payload = await request.json() as { application_id: string; status: string };
  const res = await fetch(`${API_URL}/applications/${payload.application_id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status: payload.status }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({})) as Record<string, unknown>;
    return { error: (body.detail as string) || `Error ${res.status}` };
  }
  return { ok: true };
}

export function meta({}: Route.MetaArgs) {
  return [{ title: "Applications – Hiring Dashboard" }];
}

const STATUS_COLORS: Record<string, string> = {
  submitted:  "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  reviewing:  "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  interview:  "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400",
  offer:      "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  rejected:   "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400",
  withdrawn:  "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400",
};

const STAT_TILE_STYLES: Record<string, { bg: string; num: string; label: string; dot: string }> = {
  submitted: {
    bg: "bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/50",
    num: "text-blue-700 dark:text-blue-400",
    label: "text-blue-500 dark:text-blue-500",
    dot: "bg-blue-400",
  },
  reviewing: {
    bg: "bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900/50",
    num: "text-amber-700 dark:text-amber-400",
    label: "text-amber-500 dark:text-amber-500",
    dot: "bg-amber-400",
  },
  interview: {
    bg: "bg-violet-50 dark:bg-violet-950/30 border border-violet-100 dark:border-violet-900/50",
    num: "text-violet-700 dark:text-violet-400",
    label: "text-violet-500 dark:text-violet-500",
    dot: "bg-violet-400",
  },
  offer: {
    bg: "bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/50",
    num: "text-emerald-700 dark:text-emerald-400",
    label: "text-emerald-500 dark:text-emerald-500",
    dot: "bg-emerald-400",
  },
  rejected: {
    bg: "bg-rose-50 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-900/50",
    num: "text-rose-700 dark:text-rose-400",
    label: "text-rose-500 dark:text-rose-500",
    dot: "bg-rose-400",
  },
  withdrawn: {
    bg: "bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700",
    num: "text-slate-600 dark:text-slate-400",
    label: "text-slate-400 dark:text-slate-500",
    dot: "bg-slate-400",
  },
};

// What status comes next in the pipeline
const NEXT_STATUS: Record<string, { label: string; status: string; style: string } | null> = {
  submitted:  { label: "→ Reviewing",  status: "reviewing",  style: "text-amber-700 border-amber-300 hover:bg-amber-50 dark:text-amber-400 dark:border-amber-700 dark:hover:bg-amber-900/20" },
  reviewing:  { label: "→ Interview",  status: "interview",  style: "text-violet-700 border-violet-300 hover:bg-violet-50 dark:text-violet-400 dark:border-violet-700 dark:hover:bg-violet-900/20" },
  interview:  { label: "→ Offer",      status: "offer",      style: "text-emerald-700 border-emerald-300 hover:bg-emerald-50 dark:text-emerald-400 dark:border-emerald-700 dark:hover:bg-emerald-900/20" },
  offer:      null,
  rejected:   null,
  withdrawn:  null,
};

function StatusPill({ status }: { status: string }) {
  return (
    <span className={`inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full capitalize ${STATUS_COLORS[status] ?? "bg-slate-100 text-slate-600"}`}>
      {status}
    </span>
  );
}

function ApplicationRow({ app, onStatusChange }: { app: Application; onStatusChange: (id: string, status: string) => void }) {
  const next = NEXT_STATUS[app.data.status];
  const canReject = !["rejected", "withdrawn", "offer"].includes(app.data.status);

  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-lg bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 hover:border-indigo-200 dark:hover:border-indigo-800 hover:shadow-sm transition-all duration-150">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="font-bold text-slate-900 dark:text-slate-100 truncate">{app.data.applicant_name}</p>
          <StatusPill status={app.data.status} />
        </div>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 truncate">{app.data.applicant_email}</p>
        <div className="flex items-center gap-2 mt-1 text-xs text-slate-400 dark:text-slate-500 flex-wrap">
          <span className="font-semibold text-slate-600 dark:text-slate-300">{app.data.job_title}</span>
          {app.data.department && <><span>·</span><span>{app.data.department}</span></>}
          {app.data.years_of_experience != null && <><span>·</span><span>{app.data.years_of_experience} yrs exp</span></>}
          {app.data.location && <><span>·</span><span>{app.data.location}</span></>}
          <span>·</span>
          <span>Applied {new Date(app.data.applied_date).toLocaleDateString()}</span>
        </div>
        {app.data.skills.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1.5">
            {app.data.skills.slice(0, 5).map((s) => (
              <Badge key={s} variant="secondary" className="text-xs font-normal py-0 bg-indigo-50 text-indigo-600 dark:bg-indigo-950/30 dark:text-indigo-400 border-0">{s}</Badge>
            ))}
            {app.data.skills.length > 5 && <Badge variant="secondary" className="text-xs font-normal py-0 text-slate-400">+{app.data.skills.length - 5}</Badge>}
          </div>
        )}
      </div>

      <div className="flex items-center gap-1.5 flex-wrap sm:flex-nowrap shrink-0">
        {next && (
          <Button size="sm" variant="outline" className={`text-xs h-7 font-medium ${next.style}`}
            onClick={() => onStatusChange(app.id, next.status)}>
            {next.label}
          </Button>
        )}
        {canReject && (
          <Button size="sm" variant="outline" className="text-xs h-7 text-rose-600 border-rose-200 hover:bg-rose-50 dark:text-rose-400 dark:border-rose-800 dark:hover:bg-rose-900/20"
            onClick={() => onStatusChange(app.id, "rejected")}>
            Reject
          </Button>
        )}
        <Link to={`/applications/${app.id}/review`}>
          <Button size="sm" variant="outline" className="text-xs h-7 gap-1 text-indigo-600 border-indigo-200 hover:bg-indigo-50 dark:text-indigo-400 dark:border-indigo-800 dark:hover:bg-indigo-950/40">
            <Star className="w-3 h-3" />Review
          </Button>
        </Link>
        <Link to={`/applications/${app.id}/offer`}>
          <Button size="sm" variant="outline" className="text-xs h-7 gap-1 text-emerald-600 border-emerald-200 hover:bg-emerald-50 dark:text-emerald-400 dark:border-emerald-800 dark:hover:bg-emerald-950/40">
            <Gift className="w-3 h-3" />Offer
          </Button>
        </Link>
      </div>
    </div>
  );
}

export default function AdminPage({ loaderData }: Route.ComponentProps) {
  const { applications } = loaderData as { applications: Application[] };
  const fetcher = useFetcher<typeof action>();
  const revalidator = useRevalidator();

  function handleStatusChange(applicationId: string, status: string) {
    fetcher.submit(
      { application_id: applicationId, status },
      { method: "POST", encType: "application/json" }
    );
    // Revalidate after a short delay to reflect the change
    setTimeout(() => revalidator.revalidate(), 300);
  }

  const counts = applications.reduce<Record<string, number>>((acc, a) => {
    acc[a.data.status] = (acc[a.data.status] ?? 0) + 1;
    return acc;
  }, {});

  const total = applications.length;
  const statuses = ["submitted", "reviewing", "interview", "offer", "rejected", "withdrawn"] as const;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 sticky top-0 z-10 shadow-sm">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ViewModeToggle />
            <Separator orientation="vertical" className="h-4" />
            <span className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <LayoutDashboard className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />Hiring Dashboard
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/jobs/new">
              <Button size="sm" className="gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm shadow-indigo-200 dark:shadow-indigo-900/40">
                <Plus className="w-4 h-4" />Post a Job
              </Button>
            </Link>
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 text-slate-500 border-slate-200 dark:border-slate-700 hover:border-indigo-300 hover:text-indigo-600 dark:hover:text-indigo-400"
              onClick={() => revalidator.revalidate()}
            >
              <RefreshCw className="w-3.5 h-3.5" />Refresh
            </Button>
          </div>
        </div>
      </header>

      {/* Page sub-header */}
      <div className="bg-gradient-to-r from-indigo-50 to-violet-50 dark:from-indigo-950/30 dark:to-violet-950/30 border-b border-indigo-100 dark:border-indigo-900/40">
        <div className="max-w-5xl mx-auto px-6 py-6">
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">Applications Pipeline</h1>
          <p className="mt-1 text-slate-500 dark:text-slate-400 text-sm">
            {total} total application{total !== 1 ? "s" : ""} across all stages
          </p>
        </div>
      </div>

      <main className="max-w-5xl mx-auto px-6 py-8 space-y-8">
        {/* Stat tiles */}
        {applications.length > 0 && (
          <>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
              {statuses.map((s) => {
                const tile = STAT_TILE_STYLES[s];
                return (
                  <div key={s} className={`rounded-xl p-4 text-center shadow-sm ${tile.bg}`}>
                    <p className={`text-3xl font-extrabold tabular-nums ${tile.num}`}>{counts[s] ?? 0}</p>
                    <p className={`text-xs font-semibold capitalize mt-1 ${tile.label}`}>{s}</p>
                  </div>
                );
              })}
            </div>

            {/* Pipeline progress bar */}
            {total > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Pipeline Overview</p>
                <div className="flex rounded-full overflow-hidden h-2.5 bg-slate-100 dark:bg-slate-800">
                  {statuses.map((s) => {
                    const count = counts[s] ?? 0;
                    if (count === 0) return null;
                    const pct = (count / total) * 100;
                    const colorMap: Record<string, string> = {
                      submitted: "bg-blue-400",
                      reviewing: "bg-amber-400",
                      interview: "bg-violet-400",
                      offer: "bg-emerald-400",
                      rejected: "bg-rose-400",
                      withdrawn: "bg-slate-300 dark:bg-slate-600",
                    };
                    return (
                      <div
                        key={s}
                        className={`${colorMap[s]} transition-all`}
                        style={{ width: `${pct}%` }}
                        title={`${s}: ${count}`}
                      />
                    );
                  })}
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1">
                  {statuses.map((s) => {
                    const count = counts[s] ?? 0;
                    if (count === 0) return null;
                    const dotMap: Record<string, string> = {
                      submitted: "bg-blue-400",
                      reviewing: "bg-amber-400",
                      interview: "bg-violet-400",
                      offer: "bg-emerald-400",
                      rejected: "bg-rose-400",
                      withdrawn: "bg-slate-400",
                    };
                    return (
                      <span key={s} className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <span className={`w-2 h-2 rounded-full ${dotMap[s]}`} />
                        <span className="capitalize">{s}</span>
                        <span className="font-semibold text-slate-700 dark:text-slate-300">{count}</span>
                      </span>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}

        {applications.length === 0 ? (
          <Card className="shadow-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <CardContent className="py-16 text-center space-y-4">
              <div className="flex justify-center">
                <div className="rounded-full bg-indigo-50 dark:bg-indigo-950/40 p-5 ring-1 ring-indigo-100 dark:ring-indigo-900">
                  <LayoutDashboard className="w-9 h-9 text-indigo-400" />
                </div>
              </div>
              <div>
                <p className="font-semibold text-slate-700 dark:text-slate-300">No applications yet</p>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Once candidates apply, they'll appear here.</p>
              </div>
              <Link to="/"><Button variant="outline" size="sm" className="border-indigo-200 text-indigo-600 hover:bg-indigo-50 dark:border-indigo-800 dark:text-indigo-400">View Job Listings</Button></Link>
            </CardContent>
          </Card>
        ) : (
          <Card className="shadow-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
              <CardTitle className="text-base font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <span className="w-1 h-5 rounded-full bg-indigo-500 inline-block" />
                All Applications
                <span className="ml-auto text-xs font-normal text-slate-400">{applications.length} total</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 pt-4">
              {(applications as Application[]).map((app) => (
                <ApplicationRow key={app.id} app={app} onStatusChange={handleStatusChange} />
              ))}
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
