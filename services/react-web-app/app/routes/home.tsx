import { Link } from "react-router";
import type { Route } from "./+types/home";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "~/components/ui/card";
import { ViewModeToggle } from "~/components/view-mode-toggle";
import { Briefcase, MapPin, Clock, DollarSign, Users, Plus, ArrowRight, Inbox, Sparkles } from "lucide-react";

const API_URL = process.env.VITE_PYTHON_FAST_API_CLIENT_URL ?? "http://localhost:8000";

interface JobPosting {
  id: string;
  data: {
    title: string;
    department: string;
    location: string;
    remote_allowed: boolean;
    employment_type: string;
    salary_min: number | null;
    salary_max: number | null;
    currency: string;
    skills_required: string[];
    status: string;
    posted_date: string;
    closing_date: string | null;
    hiring_manager: string | null;
    team_size: number | null;
    description: string;
    application_count: number;
  };
}

export async function loader() {
  try {
    const res = await fetch(`${API_URL}/job-postings/?status=open`);
    if (!res.ok) return { jobs: [] as JobPosting[] };
    const jobs = await res.json() as JobPosting[];
    return { jobs };
  } catch {
    return { jobs: [] as JobPosting[] };
  }
}

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Careers – Open Positions" },
    { name: "description", content: "Browse open positions and apply today" },
  ];
}

const EMPLOYMENT_LABELS: Record<string, string> = {
  full_time: "Full-time",
  part_time: "Part-time",
  contract: "Contract",
  internship: "Internship",
};

function formatSalary(min: number | null, max: number | null, currency: string) {
  if (!min && !max) return null;
  const fmt = (n: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 }).format(n);
  if (min && max) return `${fmt(min)} – ${fmt(max)}`;
  if (min) return `From ${fmt(min)}`;
  return `Up to ${fmt(max!)}`;
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const { jobs } = loaderData;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 sticky top-0 z-10 shadow-sm">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-indigo-600 p-2 shadow-sm shadow-indigo-200 dark:shadow-indigo-900/40">
              <Briefcase className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-xs text-indigo-600 dark:text-indigo-400 uppercase tracking-widest font-semibold">Hiring Portal</p>
              <p className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-tight">TalentFlow</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <ViewModeToggle />
            <Link to="/apply">
              <Button variant="outline" size="sm" className="border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-300 hover:text-indigo-600 dark:hover:text-indigo-400">
                Open Application
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <div className="relative bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 overflow-hidden">
        {/* Subtle dot pattern overlay */}
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)", backgroundSize: "24px 24px" }} />
        <div className="relative max-w-5xl mx-auto px-6 py-20 text-center space-y-6">
          <div className="flex justify-center">
            <div className="flex items-center gap-2 bg-white/15 backdrop-blur-sm rounded-full px-4 py-1.5">
              <Sparkles className="w-4 h-4 text-yellow-300" />
              <span className="text-white/90 text-sm font-medium">We're hiring</span>
            </div>
          </div>
          <h1 className="text-5xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight">
            Find Your Next<br />
            <span className="text-indigo-200">Great Hire</span>
          </h1>
          <p className="text-xl text-indigo-100 max-w-xl mx-auto">
            Discover talented people who will help your team reach new heights.
          </p>
          {jobs.length > 0 && (
            <div className="flex justify-center">
              <span className="inline-flex items-center gap-2 bg-white text-indigo-700 font-semibold text-sm px-5 py-2 rounded-full shadow-lg">
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse" />
                {jobs.length} open position{jobs.length !== 1 ? "s" : ""} right now
              </span>
            </div>
          )}
        </div>
      </div>

      <main className="max-w-5xl mx-auto px-6 py-12">
        {/* Job listings */}
        {jobs.length === 0 ? (
          <div className="text-center py-24 space-y-5">
            <div className="flex justify-center">
              <div className="rounded-full bg-indigo-50 dark:bg-indigo-950/40 p-6 ring-1 ring-indigo-100 dark:ring-indigo-900">
                <Inbox className="w-10 h-10 text-indigo-400" />
              </div>
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200">No open positions right now</h2>
              <p className="mt-1 text-slate-500 dark:text-slate-400">Check back soon, or submit an open application to get on our radar.</p>
            </div>
            <div className="flex justify-center gap-3 pt-2">
              <Link to="/apply">
                <Button variant="outline" className="border-indigo-200 text-indigo-600 hover:bg-indigo-50 dark:border-indigo-800 dark:text-indigo-400 dark:hover:bg-indigo-950/40">
                  Submit Open Application
                </Button>
              </Link>
              <Link to="/jobs/new">
                <Button className="bg-indigo-600 hover:bg-indigo-700 text-white">Post a Job</Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-4">
            {(jobs as JobPosting[]).map((job: JobPosting) => {
              const salary = formatSalary(job.data.salary_min, job.data.salary_max, job.data.currency);
              return (
                <Card
                  key={job.id}
                  className="shadow-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:shadow-md hover:-translate-y-0.5 transition-all duration-150 border-l-4 border-l-indigo-500 rounded-lg overflow-hidden"
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-2 flex-1">
                        <CardTitle className="text-xl font-bold text-slate-900 dark:text-slate-100">{job.data.title}</CardTitle>
                        <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5" />
                            {job.data.location}
                            {job.data.remote_allowed && (
                              <span className="ml-1 inline-flex items-center text-xs font-medium px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
                                Remote OK
                              </span>
                            )}
                          </span>
                          <span className="text-slate-300 dark:text-slate-600">·</span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            {EMPLOYMENT_LABELS[job.data.employment_type] ?? job.data.employment_type}
                          </span>
                          {salary && (
                            <>
                              <span className="text-slate-300 dark:text-slate-600">·</span>
                              <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                                <DollarSign className="w-3.5 h-3.5" />{salary}
                              </span>
                            </>
                          )}
                          {job.data.team_size && (
                            <>
                              <span className="text-slate-300 dark:text-slate-600">·</span>
                              <span className="flex items-center gap-1">
                                <Users className="w-3.5 h-3.5" />Team of {job.data.team_size}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                      <span className="shrink-0 inline-flex items-center text-xs font-semibold px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300 ring-1 ring-indigo-200 dark:ring-indigo-800">
                        {job.data.department}
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent className="pb-3">
                    <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2">{job.data.description}</p>
                    {job.data.skills_required.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {job.data.skills_required.slice(0, 6).map((skill: string) => (
                          <Badge
                            key={skill}
                            variant="secondary"
                            className="text-xs font-normal bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300 border-0"
                          >
                            {skill}
                          </Badge>
                        ))}
                        {job.data.skills_required.length > 6 && (
                          <Badge variant="secondary" className="text-xs font-normal text-slate-400 dark:text-slate-500">
                            +{job.data.skills_required.length - 6} more
                          </Badge>
                        )}
                      </div>
                    )}
                  </CardContent>
                  <CardFooter className="pt-0 flex items-center justify-between">
                    <span className="text-xs text-slate-400 dark:text-slate-500">
                      <span className="font-medium text-slate-500 dark:text-slate-400">{job.data.application_count}</span> applicant{job.data.application_count !== 1 ? "s" : ""}
                      {job.data.closing_date && ` · Closes ${new Date(job.data.closing_date).toLocaleDateString()}`}
                    </span>
                    <Link to={`/jobs/${job.id}`}>
                      <Button size="sm" className="gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm shadow-indigo-100 dark:shadow-indigo-900/30">
                        View & Apply <ArrowRight className="w-4 h-4" />
                      </Button>
                    </Link>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
