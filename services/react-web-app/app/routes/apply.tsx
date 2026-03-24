import { useState } from "react";
import { Link, useFetcher } from "react-router";
import type { Route } from "./+types/apply";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/components/ui/select";
import {
  ArrowLeft, CheckCircle, AlertCircle, Briefcase, User, BookOpen,
  Globe, DollarSign, Calendar, Phone, Mail, MapPin, LinkIcon as LinkICon,
  Code, FileText,
} from "lucide-react";

const API_URL = process.env.VITE_PYTHON_FAST_API_CLIENT_URL ?? "http://localhost:8000";

export async function action({ request }: Route.ActionArgs) {
  const payload = await request.json();
  const res = await fetch(`${API_URL}/applications/`, {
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
  return [{ title: "Open Application – Careers" }];
}

interface AppForm {
  applicant_name: string; applicant_email: string; applicant_phone: string;
  linkedin_url: string; github_url: string; portfolio_url: string; resume_url: string;
  cover_letter: string; location: string; remote_preferred: string;
  highest_education: string; skills: string; job_title: string; company_name: string;
  department: string; source: string; years_of_experience: string;
  desired_salary: string; available_start_date: string; work_authorization: string; notes: string;
}

const blankForm: AppForm = {
  applicant_name: "", applicant_email: "", applicant_phone: "",
  linkedin_url: "", github_url: "", portfolio_url: "", resume_url: "",
  cover_letter: "", location: "", remote_preferred: "",
  highest_education: "", skills: "", job_title: "", company_name: "",
  department: "", source: "", years_of_experience: "",
  desired_salary: "", available_start_date: "", work_authorization: "", notes: "",
};

export default function Apply() {
  const [form, setForm] = useState<AppForm>(blankForm);
  const fetcher = useFetcher<typeof action>();

  const actionData = fetcher.data;
  const isSubmitting = fetcher.state === "submitting";
  const isSuccess = !isSubmitting && actionData && "id" in actionData;
  const submitError = !isSubmitting && actionData && "error" in actionData ? actionData.error : null;

  function set(field: keyof AppForm, value: string) {
    setForm((prev: AppForm) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(e: { preventDefault(): void }) {
    e.preventDefault();
    const payload: Record<string, unknown> = {
      applicant_name: form.applicant_name,
      applicant_email: form.applicant_email,
      job_title: form.job_title || "Open Application",
      company_name: form.company_name || "Open Application",
    };
    if (form.applicant_phone) payload.applicant_phone = form.applicant_phone;
    if (form.linkedin_url) payload.linkedin_url = form.linkedin_url;
    if (form.github_url) payload.github_url = form.github_url;
    if (form.portfolio_url) payload.portfolio_url = form.portfolio_url;
    if (form.resume_url) payload.resume_url = form.resume_url;
    if (form.cover_letter) payload.cover_letter = form.cover_letter;
    if (form.location) payload.location = form.location;
    if (form.remote_preferred) payload.remote_preferred = form.remote_preferred === "true";
    if (form.highest_education) payload.highest_education = form.highest_education;
    if (form.skills) payload.skills = form.skills.split(",").map((s: string) => s.trim()).filter(Boolean);
    if (form.department) payload.department = form.department;
    if (form.source) payload.source = form.source;
    if (form.years_of_experience) payload.years_of_experience = parseFloat(form.years_of_experience);
    if (form.desired_salary) payload.desired_salary = parseFloat(form.desired_salary);
    if (form.available_start_date) payload.available_start_date = form.available_start_date;
    if (form.work_authorization) payload.work_authorization = form.work_authorization;
    if (form.notes) payload.notes = form.notes;
    fetcher.submit(payload, { method: "POST", encType: "application/json" });
  }

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-50 via-indigo-50 to-violet-50 dark:from-sky-950/20 dark:via-indigo-950/20 dark:to-slate-950 flex items-center justify-center p-6">
        <Card className="max-w-lg w-full shadow-xl border border-sky-100 dark:border-sky-900/40">
          <CardContent className="pt-10 pb-10 text-center space-y-6">
            <div className="flex justify-center">
              <div className="rounded-full bg-emerald-100 dark:bg-emerald-900/30 p-4 ring-4 ring-emerald-50 dark:ring-emerald-900/10">
                <CheckCircle className="w-12 h-12 text-emerald-600 dark:text-emerald-400" />
              </div>
            </div>
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">Application Received!</h2>
              <p className="mt-2 text-slate-500 dark:text-slate-400">
                Thanks, <span className="font-semibold text-indigo-600 dark:text-indigo-400">{form.applicant_name}</span>. We'll review your open application and reach out at <span className="font-medium">{form.applicant_email}</span>.
              </p>
            </div>
            <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-4 text-left border border-slate-100 dark:border-slate-700">
              <p className="text-xs text-slate-500 mb-1 font-medium uppercase tracking-wide">Reference ID</p>
              <p className="font-mono text-sm text-slate-700 dark:text-slate-300 break-all">{"id" in actionData! ? actionData!.id : ""}</p>
            </div>
            <Link to="/"><Button variant="outline" className="w-full border-indigo-200 text-indigo-600 hover:bg-indigo-50 dark:border-indigo-800 dark:text-indigo-400">Browse Open Positions</Button></Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 sticky top-0 z-10 shadow-sm">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-indigo-600 p-2 shadow-sm shadow-indigo-200 dark:shadow-indigo-900/40">
              <Briefcase className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-xs text-indigo-600 dark:text-indigo-400 uppercase tracking-widest font-semibold">Careers</p>
              <p className="text-sm font-bold text-slate-900 dark:text-slate-100">Open Application</p>
            </div>
          </div>
          <Link to="/">
            <Button variant="ghost" size="sm" className="gap-1.5 text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400">
              <ArrowLeft className="w-4 h-4" />Browse Jobs
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero banner */}
      <div className="bg-gradient-to-r from-sky-50 to-indigo-50 dark:from-sky-950/30 dark:to-indigo-950/30 border-b border-sky-100 dark:border-sky-900/40">
        <div className="max-w-4xl mx-auto px-6 py-8 text-center space-y-2">
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">Open Application</h1>
          <p className="text-slate-500 dark:text-slate-400">Tell us about yourself — we'll match you to the right role.</p>
        </div>
      </div>

      <main className="max-w-4xl mx-auto px-6 py-8">
        <form onSubmit={handleSubmit} noValidate>
          <div className="space-y-5">

            <Card className="shadow-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <CardHeader className="pb-4 border-l-4 border-l-indigo-400 rounded-tl-lg">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-indigo-500" />
                  <CardTitle className="text-base font-bold text-slate-800 dark:text-slate-200">Personal Information</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name <span className="text-red-500">*</span></Label>
                    <Input id="name" placeholder="Jane Smith" value={form.applicant_name} onChange={(e) => set("applicant_name", e.target.value)} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email"><span className="inline-flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" />Email <span className="text-red-500">*</span></span></Label>
                    <Input id="email" type="email" value={form.applicant_email} onChange={(e) => set("applicant_email", e.target.value)} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone"><span className="inline-flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" />Phone</span></Label>
                    <Input id="phone" type="tel" value={form.applicant_phone} onChange={(e) => set("applicant_phone", e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location"><span className="inline-flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" />Location</span></Label>
                    <Input id="location" placeholder="City, State" value={form.location} onChange={(e) => set("location", e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="linkedin">LinkedIn</Label>
                    <Input id="linkedin" type="url" placeholder="https://linkedin.com/in/..." value={form.linkedin_url} onChange={(e) => set("linkedin_url", e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="github"><span className="inline-flex items-center gap-1.5"><Code className="w-3.5 h-3.5" />GitHub</span></Label>
                    <Input id="github" type="url" placeholder="https://github.com/..." value={form.github_url} onChange={(e) => set("github_url", e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="portfolio">Portfolio</Label>
                    <Input id="portfolio" type="url" value={form.portfolio_url} onChange={(e) => set("portfolio_url", e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="resume">Resume URL</Label>
                    <Input id="resume" type="url" value={form.resume_url} onChange={(e) => set("resume_url", e.target.value)} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <CardHeader className="pb-4 border-l-4 border-l-sky-400 rounded-tl-lg">
                <div className="flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-sky-500" />
                  <CardTitle className="text-base font-bold text-slate-800 dark:text-slate-200">What are you looking for?</CardTitle>
                </div>
                <CardDescription>Help us understand the role you're targeting.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="jobtitle">Desired Job Title</Label>
                    <Input id="jobtitle" placeholder="e.g. Senior Engineer" value={form.job_title} onChange={(e) => set("job_title", e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="dept">Department</Label>
                    <Input id="dept" placeholder="e.g. Engineering, Design" value={form.department} onChange={(e) => set("department", e.target.value)} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <CardHeader className="pb-4 border-l-4 border-l-violet-400 rounded-tl-lg">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-violet-500" />
                  <CardTitle className="text-base font-bold text-slate-800 dark:text-slate-200">Background & Skills</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="education">Highest Education</Label>
                    <Select value={form.highest_education} onValueChange={(v: string) => set("highest_education", v)}>
                      <SelectTrigger><SelectValue placeholder="Select level" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="high_school">High School</SelectItem>
                        <SelectItem value="associates">Associate's</SelectItem>
                        <SelectItem value="bachelors">Bachelor's</SelectItem>
                        <SelectItem value="masters">Master's</SelectItem>
                        <SelectItem value="phd">PhD</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="yoe">Years of Experience</Label>
                    <Input id="yoe" type="number" min="0" step="0.5" value={form.years_of_experience} onChange={(e) => set("years_of_experience", e.target.value)} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="skills">Skills <span className="text-slate-400 font-normal text-xs">(comma-separated)</span></Label>
                  <Input id="skills" placeholder="React, Python, AWS, Figma..." value={form.skills} onChange={(e) => set("skills", e.target.value)} />
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <CardHeader className="pb-4 border-l-4 border-l-emerald-400 rounded-tl-lg">
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-emerald-500" />
                  <CardTitle className="text-base font-bold text-slate-800 dark:text-slate-200">Preferences & Availability</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label><span className="inline-flex items-center gap-1.5"><DollarSign className="w-3.5 h-3.5" />Desired Salary (USD)</span></Label>
                    <Input type="number" step="1000" value={form.desired_salary} onChange={(e) => set("desired_salary", e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label><span className="inline-flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" />Earliest Start Date</span></Label>
                    <Input type="date" value={form.available_start_date} onChange={(e) => set("available_start_date", e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Work Authorization</Label>
                    <Select value={form.work_authorization} onValueChange={(v: string) => set("work_authorization", v)}>
                      <SelectTrigger><SelectValue placeholder="Select status" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="citizen">US Citizen</SelectItem>
                        <SelectItem value="permanent_resident">Permanent Resident</SelectItem>
                        <SelectItem value="visa_h1b">H-1B Visa</SelectItem>
                        <SelectItem value="tn_visa">TN Visa</SelectItem>
                        <SelectItem value="visa_required">Sponsorship Required</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Remote Preference</Label>
                    <Select value={form.remote_preferred} onValueChange={(v: string) => set("remote_preferred", v)}>
                      <SelectTrigger><SelectValue placeholder="Select preference" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="true">Prefer remote</SelectItem>
                        <SelectItem value="false">Prefer in-office</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>How did you hear about us?</Label>
                    <Select value={form.source} onValueChange={(v: string) => set("source", v)}>
                      <SelectTrigger><SelectValue placeholder="Select source" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="LinkedIn">LinkedIn</SelectItem>
                        <SelectItem value="Indeed">Indeed</SelectItem>
                        <SelectItem value="Referral">Referral</SelectItem>
                        <SelectItem value="Company Site">Company Site</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <CardHeader className="pb-4 border-l-4 border-l-amber-400 rounded-tl-lg">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-amber-500" />
                  <CardTitle className="text-base font-bold text-slate-800 dark:text-slate-200">Cover Letter & Notes</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Cover Letter</Label>
                  <Textarea placeholder="Tell us about yourself and what kind of role you're looking for..." className="min-h-36 resize-none" value={form.cover_letter} onChange={(e) => set("cover_letter", e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Additional Notes</Label>
                  <Textarea className="min-h-20 resize-none" value={form.notes} onChange={(e) => set("notes", e.target.value)} />
                </div>
              </CardContent>
            </Card>

            {submitError && (
              <div className="flex items-start gap-3 rounded-lg border border-rose-200 bg-rose-50 dark:border-rose-800 dark:bg-rose-900/20 p-4">
                <AlertCircle className="w-5 h-5 text-rose-500 mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-rose-700 dark:text-rose-400 text-sm">Submission failed</p>
                  <p className="text-rose-600 dark:text-rose-300 text-sm">{submitError}</p>
                </div>
              </div>
            )}

            <div className="pb-8">
              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm shadow-indigo-100 dark:shadow-indigo-900/30 disabled:opacity-50"
                size="lg"
              >
                {isSubmitting ? (
                  <span className="flex items-center gap-2">
                    <span className="inline-block w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />Submitting…
                  </span>
                ) : "Submit Open Application"}
              </Button>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}
