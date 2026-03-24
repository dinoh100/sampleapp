import { useState } from "react";
import { Link, useFetcher } from "react-router";
import type { Route } from "./+types/applications.$id.review";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/components/ui/select";
import { Separator } from "~/components/ui/separator";
import { ArrowLeft, CheckCircle, AlertCircle, Star, ThumbsUp, ThumbsDown, Pause } from "lucide-react";

const API_URL = process.env.VITE_PYTHON_FAST_API_CLIENT_URL ?? "http://localhost:8000";

interface Application {
  id: string;
  data: {
    applicant_name: string; applicant_email: string; job_title: string;
    company_name: string; department: string | null; status: string;
    applied_date: string; years_of_experience: number | null;
    skills: string[]; location: string | null;
  };
}

export async function loader({ params }: Route.LoaderArgs) {
  const res = await fetch(`${API_URL}/applications/${params.id}`);
  if (!res.ok) throw new Response("Application not found", { status: 404 });
  return await res.json() as Application;
}

export async function action({ request, params }: Route.ActionArgs) {
  const payload = await request.json();
  const res = await fetch(`${API_URL}/applications/${params.id}/reviews`, {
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
  return [{ title: "Submit Review – Careers" }];
}

const STATUS_COLORS: Record<string, string> = {
  submitted: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  reviewing: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  interview: "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400",
  offer: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  rejected: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400",
};

const STATUS_BANNER: Record<string, string> = {
  submitted: "from-blue-500 to-blue-600",
  reviewing: "from-amber-500 to-amber-600",
  interview: "from-violet-500 to-violet-600",
  offer: "from-emerald-500 to-emerald-600",
  rejected: "from-rose-500 to-rose-600",
};

interface ReviewForm {
  stage: string; reviewer_name: string; reviewer_email: string;
  decision: string; score: string; strengths: string; concerns: string; notes: string;
}

const blankForm: ReviewForm = {
  stage: "", reviewer_name: "", reviewer_email: "",
  decision: "", score: "", strengths: "", concerns: "", notes: "",
};

export default function ReviewPage({ loaderData }: Route.ComponentProps) {
  const application = loaderData as Application;
  const [form, setForm] = useState<ReviewForm>(blankForm);
  const fetcher = useFetcher<typeof action>();

  const actionData = fetcher.data;
  const isSubmitting = fetcher.state === "submitting";
  const isSuccess = !isSubmitting && actionData && "id" in actionData;
  const submitError = !isSubmitting && actionData && "error" in actionData ? actionData.error : null;

  function set(field: keyof ReviewForm, value: string) {
    setForm((prev: ReviewForm) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(e: { preventDefault(): void }) {
    e.preventDefault();
    const payload: Record<string, unknown> = {
      stage: form.stage,
      reviewer_name: form.reviewer_name,
      reviewer_email: form.reviewer_email,
      decision: form.decision,
    };
    if (form.score) payload.score = parseInt(form.score, 10);
    if (form.strengths) payload.strengths = form.strengths;
    if (form.concerns) payload.concerns = form.concerns;
    if (form.notes) payload.notes = form.notes;
    fetcher.submit(payload, { method: "POST", encType: "application/json" });
  }

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-violet-50 to-purple-50 dark:from-indigo-950/20 dark:via-violet-950/20 dark:to-slate-950 flex items-center justify-center p-6">
        <Card className="max-w-lg w-full shadow-xl border border-indigo-100 dark:border-indigo-900/40">
          <CardContent className="pt-10 pb-10 text-center space-y-6">
            <div className="flex justify-center">
              <div className="rounded-full bg-emerald-100 dark:bg-emerald-900/30 p-4 ring-4 ring-emerald-50 dark:ring-emerald-900/10">
                <CheckCircle className="w-12 h-12 text-emerald-600 dark:text-emerald-400" />
              </div>
            </div>
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">Review Submitted</h2>
              <p className="mt-2 text-slate-500 dark:text-slate-400">
                Your <span className="font-semibold text-indigo-600 dark:text-indigo-400 capitalize">{form.stage}</span> review for <span className="font-semibold text-slate-700 dark:text-slate-300">{application.data.applicant_name}</span> has been recorded.
              </p>
            </div>
            <div className="flex justify-center gap-2 flex-wrap">
              {form.decision === "advance" && (
                <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 text-sm px-3 py-1 border-0 font-semibold">
                  Advance
                </Badge>
              )}
              {form.decision === "hold" && (
                <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 text-sm px-3 py-1 border-0 font-semibold">
                  Hold
                </Badge>
              )}
              {form.decision === "reject" && (
                <Badge className="bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400 text-sm px-3 py-1 border-0 font-semibold">
                  Reject
                </Badge>
              )}
              {form.score && (
                <Badge variant="secondary" className="text-sm px-3 py-1">
                  {"★".repeat(parseInt(form.score))}{"☆".repeat(5 - parseInt(form.score))} {form.score}/5
                </Badge>
              )}
            </div>
            <Link to="/"><Button variant="outline" className="w-full border-indigo-200 text-indigo-600 hover:bg-indigo-50 dark:border-indigo-800 dark:text-indigo-400">Back to Job Listings</Button></Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const bannerGradient = STATUS_BANNER[application.data.status] ?? "from-indigo-500 to-violet-500";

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
            <Star className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />Submit Review
          </span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-8">
        {/* Application summary card with coloured top banner */}
        <Card className="shadow-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 mb-6 overflow-hidden">
          {/* Coloured status banner at top of card */}
          <div className={`h-1.5 w-full bg-gradient-to-r ${bannerGradient}`} />
          <CardContent className="pt-6 pb-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold mb-1">Reviewing Application</p>
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100">{application.data.applicant_name}</h2>
                <p className="text-slate-500 text-sm mt-0.5">{application.data.applicant_email}</p>
                <div className="flex items-center gap-2 mt-2 text-sm text-slate-600 dark:text-slate-400">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{application.data.job_title}</span>
                  {application.data.department && <><span className="text-slate-300">·</span><span>{application.data.department}</span></>}
                  {application.data.years_of_experience != null && <><span className="text-slate-300">·</span><span>{application.data.years_of_experience} yrs exp</span></>}
                </div>
                {application.data.skills.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {application.data.skills.slice(0, 8).map((s: string) => (
                      <Badge key={s} variant="secondary" className="text-xs font-normal bg-indigo-50 text-indigo-600 dark:bg-indigo-950/30 dark:text-indigo-400 border-0">{s}</Badge>
                    ))}
                  </div>
                )}
              </div>
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize shrink-0 ${STATUS_COLORS[application.data.status] ?? "bg-slate-100 text-slate-600"}`}>
                {application.data.status}
              </span>
            </div>
          </CardContent>
        </Card>

        <form onSubmit={handleSubmit} noValidate>
          <div className="space-y-5">
            <Card className="shadow-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <CardHeader className="pb-4 border-l-4 border-l-indigo-400 rounded-tl-lg">
                <CardTitle className="text-base font-bold text-slate-800 dark:text-slate-200">Reviewer Details</CardTitle>
                <CardDescription>Who is submitting this review?</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="rname">Your Name <span className="text-red-500">*</span></Label>
                    <Input id="rname" placeholder="Alex Johnson" value={form.reviewer_name} onChange={(e) => set("reviewer_name", e.target.value)} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="remail">Your Email <span className="text-red-500">*</span></Label>
                    <Input id="remail" type="email" placeholder="alex@company.com" value={form.reviewer_email} onChange={(e) => set("reviewer_email", e.target.value)} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="stage">Review Stage <span className="text-red-500">*</span></Label>
                    <Select value={form.stage} onValueChange={(v: string) => set("stage", v)}>
                      <SelectTrigger id="stage"><SelectValue placeholder="Select stage" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="screening">Screening</SelectItem>
                        <SelectItem value="technical">Technical</SelectItem>
                        <SelectItem value="cultural">Cultural Fit</SelectItem>
                        <SelectItem value="final">Final Round</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="score">Overall Score</Label>
                    <Select value={form.score} onValueChange={(v: string) => set("score", v)}>
                      <SelectTrigger id="score">
                        <SelectValue placeholder="Rate 1–5" />
                      </SelectTrigger>
                      <SelectContent>
                        {[1,2,3,4,5].map((n) => (
                          <SelectItem key={n} value={String(n)}>
                            {"★".repeat(n)}{"☆".repeat(5-n)} – {n}/5
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Decision card — visually distinct buttons */}
            <Card className="shadow-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <CardHeader className="pb-4 border-l-4 border-l-violet-400 rounded-tl-lg">
                <CardTitle className="text-base font-bold text-slate-800 dark:text-slate-200">
                  Decision <span className="text-red-500">*</span>
                </CardTitle>
                <CardDescription>Your hiring recommendation for this candidate.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    {
                      value: "advance",
                      label: "Advance",
                      icon: ThumbsUp,
                      idle: "border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 dark:hover:border-emerald-700 dark:hover:bg-emerald-950/30 dark:hover:text-emerald-400",
                      active: "border-emerald-500 bg-emerald-500 text-white shadow-md shadow-emerald-200 dark:shadow-emerald-900/40",
                    },
                    {
                      value: "hold",
                      label: "Hold",
                      icon: Pause,
                      idle: "border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-amber-300 hover:bg-amber-50 hover:text-amber-700 dark:hover:border-amber-700 dark:hover:bg-amber-950/30 dark:hover:text-amber-400",
                      active: "border-amber-500 bg-amber-500 text-white shadow-md shadow-amber-200 dark:shadow-amber-900/40",
                    },
                    {
                      value: "reject",
                      label: "Reject",
                      icon: ThumbsDown,
                      idle: "border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 dark:hover:border-rose-700 dark:hover:bg-rose-950/30 dark:hover:text-rose-400",
                      active: "border-rose-500 bg-rose-500 text-white shadow-md shadow-rose-200 dark:shadow-rose-900/40",
                    },
                  ].map(({ value, label, icon: Icon, idle, active }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => set("decision", value)}
                      className={`flex flex-col items-center gap-2.5 p-5 rounded-xl border-2 transition-all duration-150 cursor-pointer font-medium ${
                        form.decision === value ? active : idle
                      }`}
                    >
                      <Icon className="w-6 h-6" />
                      <span className="text-sm">{label}</span>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <CardHeader className="pb-4 border-l-4 border-l-amber-400 rounded-tl-lg">
                <CardTitle className="text-base font-bold text-slate-800 dark:text-slate-200">Feedback</CardTitle>
                <CardDescription>Structured notes for the hiring team.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="strengths">Strengths</Label>
                  <Textarea id="strengths" placeholder="What stood out positively about this candidate?" className="min-h-24 resize-none" value={form.strengths} onChange={(e) => set("strengths", e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="concerns">Concerns</Label>
                  <Textarea id="concerns" placeholder="Any gaps, hesitations, or areas of risk?" className="min-h-24 resize-none" value={form.concerns} onChange={(e) => set("concerns", e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="notes">Additional Notes</Label>
                  <Textarea id="notes" placeholder="Follow-up questions, context for next stage, etc." className="min-h-20 resize-none" value={form.notes} onChange={(e) => set("notes", e.target.value)} />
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
                disabled={isSubmitting || !form.stage || !form.decision || !form.reviewer_name || !form.reviewer_email}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm shadow-indigo-100 dark:shadow-indigo-900/30 disabled:opacity-50"
                size="lg"
              >
                {isSubmitting ? (
                  <span className="flex items-center gap-2">
                    <span className="inline-block w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />Submitting…
                  </span>
                ) : "Submit Review"}
              </Button>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}
