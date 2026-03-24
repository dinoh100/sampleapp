import { useState } from "react";
import { Link, useFetcher } from "react-router";
import type { Route } from "./+types/jobs.new";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/components/ui/select";
import { Separator } from "~/components/ui/separator";
import { Switch } from "~/components/ui/switch";
import { ArrowLeft, Briefcase, CheckCircle, X, Plus } from "lucide-react";

const API_URL = process.env.VITE_PYTHON_FAST_API_CLIENT_URL ?? "http://localhost:8000";

export async function action({ request }: Route.ActionArgs) {
  const payload = await request.json();
  const res = await fetch(`${API_URL}/job-postings/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({})) as Record<string, unknown>;
    return { error: (body.detail as string) || `Error ${res.status}` };
  }
  const data = await res.json() as { id: string };
  return { id: data.id };
}

export function meta({}: Route.MetaArgs) {
  return [{ title: "Post a Job – Careers" }];
}

interface PostingForm {
  title: string;
  department: string;
  location: string;
  remote_allowed: boolean;
  employment_type: string;
  salary_min: string;
  salary_max: string;
  currency: string;
  description: string;
  requirements: string;
  hiring_manager: string;
  team_size: string;
  closing_date: string;
}

const blankForm: PostingForm = {
  title: "",
  department: "",
  location: "",
  remote_allowed: false,
  employment_type: "full_time",
  salary_min: "",
  salary_max: "",
  currency: "USD",
  description: "",
  requirements: "",
  hiring_manager: "",
  team_size: "",
  closing_date: "",
};

export default function JobsNewPage({}: Route.ComponentProps) {
  const [form, setForm] = useState<PostingForm>(blankForm);
  const [skillInput, setSkillInput] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const fetcher = useFetcher<typeof action>();

  const actionData = fetcher.data;
  const isSubmitting = fetcher.state === "submitting";
  const isSuccess = !isSubmitting && actionData && "id" in actionData;
  const submitError = !isSubmitting && actionData && "error" in actionData ? actionData.error : null;

  function set<K extends keyof PostingForm>(field: K, value: PostingForm[K]) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function addSkill() {
    const s = skillInput.trim();
    if (s && !skills.includes(s)) {
      setSkills((prev) => [...prev, s]);
    }
    setSkillInput("");
  }

  function removeSkill(s: string) {
    setSkills((prev) => prev.filter((x) => x !== s));
  }

  function handleSkillKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addSkill();
    }
  }

  function handleSubmit(e: { preventDefault(): void }) {
    e.preventDefault();
    const payload: Record<string, unknown> = {
      title: form.title,
      department: form.department,
      location: form.location,
      remote_allowed: form.remote_allowed,
      employment_type: form.employment_type,
      currency: form.currency,
      description: form.description,
      requirements: form.requirements,
      skills_required: skills,
    };
    if (form.salary_min) payload.salary_min = parseFloat(form.salary_min);
    if (form.salary_max) payload.salary_max = parseFloat(form.salary_max);
    if (form.hiring_manager) payload.hiring_manager = form.hiring_manager;
    if (form.team_size) payload.team_size = parseInt(form.team_size, 10);
    if (form.closing_date) payload.closing_date = form.closing_date;
    fetcher.submit(payload, { method: "POST", encType: "application/json" });
  }

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-violet-50 to-purple-50 dark:from-indigo-950/30 dark:via-violet-950/20 dark:to-slate-950 flex items-center justify-center p-6">
        <Card className="max-w-lg w-full shadow-xl border border-indigo-100 dark:border-indigo-900/40">
          <CardContent className="pt-10 pb-10 text-center space-y-6">
            <div className="flex justify-center">
              <div className="rounded-full bg-emerald-100 dark:bg-emerald-900/30 p-4 ring-4 ring-emerald-50 dark:ring-emerald-900/10">
                <CheckCircle className="w-12 h-12 text-emerald-600 dark:text-emerald-400" />
              </div>
            </div>
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">Job Posted!</h2>
              <p className="mt-2 text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-indigo-600 dark:text-indigo-400">{form.title}</span> is now live and accepting applications.
              </p>
            </div>
            {skills.length > 0 && (
              <div className="flex flex-wrap justify-center gap-1.5">
                {skills.map((s) => (
                  <Badge key={s} variant="secondary" className="text-xs bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300 border-0">{s}</Badge>
                ))}
              </div>
            )}
            <div className="flex flex-col gap-2">
              <Link to="/"><Button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white">View All Listings</Button></Link>
              <Button variant="outline" className="w-full border-indigo-200 text-indigo-600 hover:bg-indigo-50 dark:border-indigo-800 dark:text-indigo-400" onClick={() => { setForm(blankForm); setSkills([]); fetcher.load(""); }}>
                Post Another Job
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 sticky top-0 z-10 shadow-sm">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center gap-4">
          <Link to="/" className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors font-medium">
            <ArrowLeft className="w-4 h-4" />Home
          </Link>
          <Separator orientation="vertical" className="h-4" />
          <span className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
            <Briefcase className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />Post a Job
          </span>
        </div>
      </header>

      {/* Page hero banner */}
      <div className="bg-gradient-to-r from-indigo-50 to-violet-50 dark:from-indigo-950/30 dark:to-violet-950/30 border-b border-indigo-100 dark:border-indigo-900/40">
        <div className="max-w-3xl mx-auto px-6 py-8 flex items-center gap-4">
          <div className="rounded-xl bg-indigo-600 p-3 shadow-md shadow-indigo-200 dark:shadow-indigo-900/40 shrink-0">
            <Briefcase className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">Post a New Position</h1>
            <p className="mt-0.5 text-slate-500 dark:text-slate-400 text-sm">Fill in the details below to publish an open role to your careers page.</p>
          </div>
        </div>
      </div>

      <main className="max-w-3xl mx-auto px-6 py-8">
        <form onSubmit={handleSubmit} noValidate>
          <div className="space-y-5">
            {/* Basic info */}
            <Card className="shadow-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <CardHeader className="pb-4 border-l-4 border-l-indigo-400 rounded-tl-lg">
                <CardTitle className="text-base font-bold text-slate-800 dark:text-slate-200">Position Details</CardTitle>
                <CardDescription>Core information about the role.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Job Title <span className="text-red-500">*</span></Label>
                  <Input id="title" placeholder="e.g. Senior Software Engineer" value={form.title} onChange={(e) => set("title", e.target.value)} required />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="dept">Department <span className="text-red-500">*</span></Label>
                    <Input id="dept" placeholder="e.g. Engineering" value={form.department} onChange={(e) => set("department", e.target.value)} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="emp-type">Employment Type <span className="text-red-500">*</span></Label>
                    <Select value={form.employment_type} onValueChange={(v: string) => set("employment_type", v)}>
                      <SelectTrigger id="emp-type"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="full_time">Full-time</SelectItem>
                        <SelectItem value="part_time">Part-time</SelectItem>
                        <SelectItem value="contract">Contract</SelectItem>
                        <SelectItem value="internship">Internship</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="location">Location <span className="text-red-500">*</span></Label>
                    <Input id="location" placeholder="e.g. San Francisco, CA" value={form.location} onChange={(e) => set("location", e.target.value)} required />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium leading-none">Remote OK?</Label>
                    <div className="flex items-center gap-3 h-10">
                      <Switch
                        id="remote"
                        checked={form.remote_allowed}
                        onCheckedChange={(v: boolean) => set("remote_allowed", v)}
                      />
                      <Label htmlFor="remote" className="text-sm text-slate-500 cursor-pointer">
                        {form.remote_allowed ? "Remote allowed" : "On-site only"}
                      </Label>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Description */}
            <Card className="shadow-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <CardHeader className="pb-4 border-l-4 border-l-violet-400 rounded-tl-lg">
                <CardTitle className="text-base font-bold text-slate-800 dark:text-slate-200">Description & Requirements</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="desc">Job Description <span className="text-red-500">*</span></Label>
                  <Textarea id="desc" placeholder="Overview of the role, responsibilities, and what the team does…" className="min-h-32 resize-none" value={form.description} onChange={(e) => set("description", e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="req">Requirements <span className="text-red-500">*</span></Label>
                  <Textarea id="req" placeholder="Qualifications, experience, and must-haves…" className="min-h-28 resize-none" value={form.requirements} onChange={(e) => set("requirements", e.target.value)} required />
                </div>
              </CardContent>
            </Card>

            {/* Skills */}
            <Card className="shadow-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <CardHeader className="pb-4 border-l-4 border-l-indigo-300 rounded-tl-lg">
                <CardTitle className="text-base font-bold text-slate-800 dark:text-slate-200">Required Skills</CardTitle>
                <CardDescription>Add skills candidates should have (press Enter or comma to add).</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex gap-2">
                  <Input
                    placeholder="e.g. TypeScript"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={handleSkillKeyDown}
                    className="flex-1"
                  />
                  <Button type="button" variant="outline" size="icon" onClick={addSkill} className="border-indigo-200 text-indigo-600 hover:bg-indigo-50 dark:border-indigo-800 dark:text-indigo-400">
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                {skills.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {skills.map((s) => (
                      <Badge key={s} variant="secondary" className="gap-1 pr-1.5 text-xs bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300 border-0">
                        {s}
                        <button type="button" onClick={() => removeSkill(s)} className="ml-0.5 hover:text-rose-500 transition-colors">
                          <X className="w-3 h-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Compensation & meta */}
            <Card className="shadow-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <CardHeader className="pb-4 border-l-4 border-l-emerald-400 rounded-tl-lg">
                <CardTitle className="text-base font-bold text-slate-800 dark:text-slate-200">Compensation & Team</CardTitle>
                <CardDescription>Optional details shown to candidates.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="currency">Currency</Label>
                    <Select value={form.currency} onValueChange={(v: string) => set("currency", v)}>
                      <SelectTrigger id="currency"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="USD">USD</SelectItem>
                        <SelectItem value="EUR">EUR</SelectItem>
                        <SelectItem value="GBP">GBP</SelectItem>
                        <SelectItem value="CAD">CAD</SelectItem>
                        <SelectItem value="AUD">AUD</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sal-min">Salary Min</Label>
                    <Input id="sal-min" type="number" placeholder="80000" value={form.salary_min} onChange={(e) => set("salary_min", e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sal-max">Salary Max</Label>
                    <Input id="sal-max" type="number" placeholder="120000" value={form.salary_max} onChange={(e) => set("salary_max", e.target.value)} />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="hm">Hiring Manager</Label>
                    <Input id="hm" placeholder="Name or email" value={form.hiring_manager} onChange={(e) => set("hiring_manager", e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="team-size">Team Size</Label>
                    <Input id="team-size" type="number" placeholder="8" value={form.team_size} onChange={(e) => set("team_size", e.target.value)} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="closing">Closing Date</Label>
                  <Input id="closing" type="date" value={form.closing_date} onChange={(e) => set("closing_date", e.target.value)} />
                </div>
              </CardContent>
            </Card>

            {submitError && (
              <div className="flex items-start gap-3 rounded-lg border border-rose-200 bg-rose-50 dark:border-rose-800 dark:bg-rose-900/20 p-4">
                <div>
                  <p className="font-semibold text-rose-700 dark:text-rose-400 text-sm">Failed to post job</p>
                  <p className="text-rose-600 dark:text-rose-300 text-sm">{submitError}</p>
                </div>
              </div>
            )}

            <div className="pb-8">
              <Button
                type="submit"
                disabled={isSubmitting || !form.title || !form.department || !form.location || !form.description || !form.requirements}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm shadow-indigo-100 dark:shadow-indigo-900/30 disabled:opacity-50"
                size="lg"
              >
                {isSubmitting ? (
                  <span className="flex items-center gap-2">
                    <span className="inline-block w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />Publishing…
                  </span>
                ) : "Publish Job Posting"}
              </Button>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}
