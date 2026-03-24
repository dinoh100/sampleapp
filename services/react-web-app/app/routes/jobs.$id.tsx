import { useState } from "react";
import { Link, useFetcher } from "react-router";
import type { Route } from "./+types/jobs.$id";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/components/ui/select";
import { Separator } from "~/components/ui/separator";
import {
  ArrowLeft, MapPin, Clock, DollarSign, Users, Briefcase,
  CheckCircle, AlertCircle, Calendar, Globe, Phone, Mail,
  Link as LinkIcon, BookOpen, Code, User,
} from "lucide-react";

const API_URL = process.env.VITE_PYTHON_FAST_API_CLIENT_URL ?? "http://localhost:8000";

const EMPLOYMENT_LABELS: Record<string, string> = {
  full_time: "Full-time", part_time: "Part-time", contract: "Contract", internship: "Internship",
};

interface JobPosting {
  id: string;
  data: {
    title: string; description: string; requirements: string;
    department: string; location: string; remote_allowed: boolean;
    employment_type: string; salary_min: number | null; salary_max: number | null;
    currency: string; skills_required: string[]; status: string;
    posted_date: string; closing_date: string | null;
    hiring_manager: string | null; team_size: number | null; application_count: number;
  };
}

export async function loader({ params }: Route.LoaderArgs) {
  const res = await fetch(`${API_URL}/job-postings/${params.id}`);
  if (!res.ok) throw new Response("Not Found", { status: 404 });
  return await res.json() as JobPosting;
}

export async function action({ request, params }: Route.ActionArgs) {
  const payload = await request.json() as Record<string, unknown>;
  payload.job_posting_id = params.id;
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

export function meta({ data }: Route.MetaArgs) {
  const title = (data as JobPosting | undefined)?.data?.title ?? "Job Details";
  return [{ title: `${title} – Careers` }];
}

interface AppForm {
  applicant_name: string; applicant_email: string; applicant_phone: string;
  linkedin_url: string; github_url: string; portfolio_url: string; resume_url: string;
  cover_letter: string; location: string; remote_preferred: string;
  highest_education: string; skills: string; source: string;
  years_of_experience: string; desired_salary: string;
  available_start_date: string; work_authorization: string; notes: string;
}

const blankForm: AppForm = {
  applicant_name: "", applicant_email: "", applicant_phone: "",
  linkedin_url: "", github_url: "", portfolio_url: "", resume_url: "",
  cover_letter: "", location: "", remote_preferred: "",
  highest_education: "", skills: "", source: "",
  years_of_experience: "", desired_salary: "",
  available_start_date: "", work_authorization: "", notes: "",
};

function formatSalary(min: number | null, max: number | null, currency: string) {
  if (!min && !max) return null;
  const fmt = (n: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 }).format(n);
  if (min && max) return `${fmt(min)} – ${fmt(max)}`;
  if (min) return `From ${fmt(min)}`;
  return `Up to ${fmt(max!)}`;
}

export default function JobDetail({ loaderData }: Route.ComponentProps) {
  const job = loaderData as JobPosting;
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
      job_title: job.data.title,
      company_name: "Our Company",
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
    if (form.source) payload.source = form.source;
    if (form.years_of_experience) payload.years_of_experience = parseFloat(form.years_of_experience);
    if (form.desired_salary) payload.desired_salary = parseFloat(form.desired_salary);
    if (form.available_start_date) payload.available_start_date = form.available_start_date;
    if (form.work_authorization) payload.work_authorization = form.work_authorization;
    if (form.notes) payload.notes = form.notes;
    fetcher.submit(payload, { method: "POST", encType: "application/json" });
  }

  const salary = formatSalary(job.data.salary_min, job.data.salary_max, job.data.currency);

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 flex items-center justify-center p-6">
        <Card className="max-w-lg w-full shadow-xl border-0">
          <CardContent className="pt-10 pb-10 text-center space-y-6">
            <div className="flex justify-center">
              <div className="rounded-full bg-green-100 dark:bg-green-900/30 p-4">
                <CheckCircle className="w-12 h-12 text-green-600 dark:text-green-400" />
              </div>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Application Submitted!</h2>
              <p className="mt-2 text-slate-500 dark:text-slate-400">
                Thanks, <span className="font-semibold text-slate-700 dark:text-slate-300">{form.applicant_name}</span>. Your application for <span className="font-semibold text-slate-700 dark:text-slate-300">{job.data.title}</span> is in.
              </p>
            </div>
            <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-4 text-left">
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Application Reference</p>
              <p className="font-mono text-sm text-slate-700 dark:text-slate-300 break-all">{"id" in actionData! ? actionData!.id : ""}</p>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              We'll be in touch at <span className="font-medium">{form.applicant_email}</span> within 5–7 business days.
            </p>
            <Link to="/"><Button variant="outline" className="w-full">View All Positions</Button></Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      <header className="border-b bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center gap-4">
          <Link to="/" className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 transition-colors">
            <ArrowLeft className="w-4 h-4" />All Jobs
          </Link>
          <Separator orientation="vertical" className="h-4" />
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300 truncate">{job.data.title}</span>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">

          {/* Left: Job Details */}
          <div className="lg:col-span-2 space-y-6">
            <div>
              <Badge variant="outline" className="mb-3 text-slate-600">{job.data.department}</Badge>
              <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">{job.data.title}</h1>
              <div className="mt-3 space-y-1.5 text-sm text-slate-500 dark:text-slate-400">
                <p className="flex items-center gap-2"><MapPin className="w-4 h-4 shrink-0" />{job.data.location}{job.data.remote_allowed && " · Remote OK"}</p>
                <p className="flex items-center gap-2"><Clock className="w-4 h-4 shrink-0" />{EMPLOYMENT_LABELS[job.data.employment_type] ?? job.data.employment_type}</p>
                {salary && <p className="flex items-center gap-2"><DollarSign className="w-4 h-4 shrink-0" />{salary}</p>}
                {job.data.team_size && <p className="flex items-center gap-2"><Users className="w-4 h-4 shrink-0" />Team of {job.data.team_size}</p>}
                {job.data.hiring_manager && <p className="flex items-center gap-2"><Briefcase className="w-4 h-4 shrink-0" />Hiring: {job.data.hiring_manager}</p>}
                {job.data.closing_date && <p className="flex items-center gap-2"><Calendar className="w-4 h-4 shrink-0" />Closes {new Date(job.data.closing_date).toLocaleDateString()}</p>}
              </div>
            </div>

            <Separator />

            <div className="space-y-2">
              <h2 className="font-semibold text-slate-900 dark:text-slate-100">About the Role</h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-line">{job.data.description}</p>
            </div>

            <div className="space-y-2">
              <h2 className="font-semibold text-slate-900 dark:text-slate-100">Requirements</h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-line">{job.data.requirements}</p>
            </div>

            {job.data.skills_required.length > 0 && (
              <div className="space-y-2">
                <h2 className="font-semibold text-slate-900 dark:text-slate-100">Skills</h2>
                <div className="flex flex-wrap gap-1.5">
                  {job.data.skills_required.map((skill: string) => (
                    <Badge key={skill} variant="secondary" className="font-normal">{skill}</Badge>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: Application Form */}
          <div className="lg:col-span-3">
            <form onSubmit={handleSubmit} noValidate>
              <div className="space-y-5">

                <Card className="shadow-sm border-0 bg-white dark:bg-slate-900">
                  <CardHeader className="pb-4">
                    <div className="flex items-center gap-2"><User className="w-4 h-4 text-slate-500" /><CardTitle className="text-base">Personal Information</CardTitle></div>
                    <CardDescription>Your contact details.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="name">Full Name <span className="text-red-500">*</span></Label>
                        <Input id="name" placeholder="Jane Smith" value={form.applicant_name} onChange={(e) => set("applicant_name", e.target.value)} required />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email"><span className="inline-flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" />Email <span className="text-red-500">*</span></span></Label>
                        <Input id="email" type="email" placeholder="jane@example.com" value={form.applicant_email} onChange={(e) => set("applicant_email", e.target.value)} required />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="phone"><span className="inline-flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" />Phone</span></Label>
                        <Input id="phone" type="tel" placeholder="+1 (555) 000-0000" value={form.applicant_phone} onChange={(e) => set("applicant_phone", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="location"><span className="inline-flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" />Current Location</span></Label>
                        <Input id="location" placeholder="e.g. New York, NY" value={form.location} onChange={(e) => set("location", e.target.value)} />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="linkedin"><span className="inline-flex items-center gap-1.5"><LinkIcon className="w-3.5 h-3.5" />LinkedIn</span></Label>
                        <Input id="linkedin" type="url" placeholder="https://linkedin.com/in/..." value={form.linkedin_url} onChange={(e) => set("linkedin_url", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="github"><span className="inline-flex items-center gap-1.5"><Code className="w-3.5 h-3.5" />GitHub</span></Label>
                        <Input id="github" type="url" placeholder="https://github.com/..." value={form.github_url} onChange={(e) => set("github_url", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="portfolio">Portfolio / Website</Label>
                        <Input id="portfolio" type="url" placeholder="https://yoursite.com" value={form.portfolio_url} onChange={(e) => set("portfolio_url", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="resume">Resume URL</Label>
                        <Input id="resume" type="url" placeholder="https://..." value={form.resume_url} onChange={(e) => set("resume_url", e.target.value)} />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="shadow-sm border-0 bg-white dark:bg-slate-900">
                  <CardHeader className="pb-4">
                    <div className="flex items-center gap-2"><BookOpen className="w-4 h-4 text-slate-500" /><CardTitle className="text-base">Background</CardTitle></div>
                    <CardDescription>Education, skills, and experience.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="education">Highest Education</Label>
                        <Select value={form.highest_education} onValueChange={(v: string) => set("highest_education", v)}>
                          <SelectTrigger id="education"><SelectValue placeholder="Select level" /></SelectTrigger>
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
                        <Input id="yoe" type="number" min="0" step="0.5" placeholder="e.g. 5" value={form.years_of_experience} onChange={(e) => set("years_of_experience", e.target.value)} />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="skills">Skills <span className="text-slate-400 font-normal text-xs">(comma-separated)</span></Label>
                      <Input id="skills" placeholder="React, TypeScript, Python, AWS..." value={form.skills} onChange={(e) => set("skills", e.target.value)} />
                    </div>
                  </CardContent>
                </Card>

                <Card className="shadow-sm border-0 bg-white dark:bg-slate-900">
                  <CardHeader className="pb-4">
                    <div className="flex items-center gap-2"><Globe className="w-4 h-4 text-slate-500" /><CardTitle className="text-base">Screening</CardTitle></div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="salary"><span className="inline-flex items-center gap-1.5"><DollarSign className="w-3.5 h-3.5" />Desired Salary (USD)</span></Label>
                        <Input id="salary" type="number" step="1000" placeholder="e.g. 120000" value={form.desired_salary} onChange={(e) => set("desired_salary", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="startdate"><span className="inline-flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" />Earliest Start</span></Label>
                        <Input id="startdate" type="date" value={form.available_start_date} onChange={(e) => set("available_start_date", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="workauth">Work Authorization</Label>
                        <Select value={form.work_authorization} onValueChange={(v: string) => set("work_authorization", v)}>
                          <SelectTrigger id="workauth"><SelectValue placeholder="Select status" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="citizen">US Citizen</SelectItem>
                            <SelectItem value="permanent_resident">Permanent Resident</SelectItem>
                            <SelectItem value="visa_h1b">H-1B Visa</SelectItem>
                            <SelectItem value="tn_visa">TN Visa</SelectItem>
                            <SelectItem value="visa_other">Other Visa</SelectItem>
                            <SelectItem value="visa_required">Sponsorship Required</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="remote">Remote Preference</Label>
                        <Select value={form.remote_preferred} onValueChange={(v: string) => set("remote_preferred", v)}>
                          <SelectTrigger id="remote"><SelectValue placeholder="Select preference" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="true">Prefer remote</SelectItem>
                            <SelectItem value="false">Prefer in-office</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="source">How did you find us?</Label>
                        <Select value={form.source} onValueChange={(v: string) => set("source", v)}>
                          <SelectTrigger id="source"><SelectValue placeholder="Select source" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="LinkedIn">LinkedIn</SelectItem>
                            <SelectItem value="Indeed">Indeed</SelectItem>
                            <SelectItem value="Glassdoor">Glassdoor</SelectItem>
                            <SelectItem value="Referral">Employee Referral</SelectItem>
                            <SelectItem value="Company Site">Company Website</SelectItem>
                            <SelectItem value="Other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="shadow-sm border-0 bg-white dark:bg-slate-900">
                  <CardHeader className="pb-4">
                    <CardTitle className="text-base">Cover Letter & Notes</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="cover">Cover Letter</Label>
                      <Textarea id="cover" placeholder={`Tell us why you're excited about the ${job.data.title} role...`} className="min-h-36 resize-none" value={form.cover_letter} onChange={(e) => set("cover_letter", e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="notes">Additional Notes</Label>
                      <Textarea id="notes" placeholder="Anything else you'd like us to know..." className="min-h-20 resize-none" value={form.notes} onChange={(e) => set("notes", e.target.value)} />
                    </div>
                  </CardContent>
                </Card>

                {submitError && (
                  <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20 p-4">
                    <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="font-medium text-red-700 dark:text-red-400 text-sm">Submission failed</p>
                      <p className="text-red-600 dark:text-red-300 text-sm mt-0.5">{submitError}</p>
                    </div>
                  </div>
                )}

                <div className="pb-8">
                  <Button type="submit" disabled={isSubmitting} className="w-full" size="lg">
                    {isSubmitting ? (
                      <span className="flex items-center gap-2">
                        <span className="inline-block w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                        Submitting…
                      </span>
                    ) : "Submit Application"}
                  </Button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
