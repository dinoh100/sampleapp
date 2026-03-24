import { useState } from "react";
import { Link, useFetcher } from "react-router";
import type { Route } from "./+types/applications.$id.offer";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/components/ui/select";
import { Separator } from "~/components/ui/separator";
import { ArrowLeft, CheckCircle, AlertCircle, PartyPopper } from "lucide-react";

const API_URL = process.env.VITE_PYTHON_FAST_API_CLIENT_URL ?? "http://localhost:8000";

interface Application {
  id: string;
  data: {
    applicant_name: string;
    applicant_email: string;
    job_title: string;
    company_name: string;
    department: string | null;
    status: string;
  };
}

interface Offer {
  id: string;
  data: {
    salary_offered: number;
    currency: string;
    equity_percent: number | null;
    signing_bonus: number | null;
    start_date: string;
    expiry_date: string;
    status: string;
    notes: string | null;
    offered_at: string;
    responded_at: string | null;
  };
}

export async function loader({ params }: Route.LoaderArgs) {
  const [appRes, offersRes] = await Promise.all([
    fetch(`${API_URL}/applications/${params.id}`),
    fetch(`${API_URL}/applications/${params.id}/offers`),
  ]);
  if (!appRes.ok) throw new Response("Application not found", { status: 404 });
  const application = await appRes.json() as Application;
  const offers = offersRes.ok ? await offersRes.json() as Offer[] : [];
  return { application, offers };
}

export async function action({ request, params }: Route.ActionArgs) {
  const payload = await request.json() as { _action?: string; offer_id?: string; status?: string } & Record<string, unknown>;

  if (payload._action === "update_status" && payload.offer_id) {
    const res = await fetch(`${API_URL}/offers/${payload.offer_id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: payload.status }),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({})) as Record<string, unknown>;
      return { error: (body.detail as string) || `Error ${res.status}` };
    }
    return { updated: true };
  }

  const res = await fetch(`${API_URL}/applications/${params.id}/offers`, {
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
  return [{ title: "Extend Offer – Careers" }];
}

interface OfferForm {
  salary_offered: string;
  currency: string;
  equity_percent: string;
  signing_bonus: string;
  start_date: string;
  expiry_date: string;
  notes: string;
}

const blankForm: OfferForm = {
  salary_offered: "",
  currency: "USD",
  equity_percent: "",
  signing_bonus: "",
  start_date: "",
  expiry_date: "",
  notes: "",
};

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  accepted: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  declined: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400",
  rescinded: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400",
};

const APP_STATUS_COLORS: Record<string, string> = {
  submitted: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  reviewing: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  interview: "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400",
  offer: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  rejected: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400",
  withdrawn: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400",
};

function formatCurrency(amount: number, currency: string) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 }).format(amount);
}

export default function OfferPage({ loaderData }: Route.ComponentProps) {
  const { application, offers } = loaderData as { application: Application; offers: Offer[] };
  const [form, setForm] = useState<OfferForm>(blankForm);
  const fetcher = useFetcher<typeof action>();
  const statusFetcher = useFetcher<typeof action>();

  const actionData = fetcher.data;
  const isSubmitting = fetcher.state === "submitting";
  const isSuccess = !isSubmitting && actionData && "id" in actionData;
  const submitError = !isSubmitting && actionData && "error" in actionData ? actionData.error : null;

  const activeOffer = offers.find((o) => o.data.status !== "rescinded") ?? null;
  const hasActiveOffer = activeOffer !== null;

  function set(field: keyof OfferForm, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(e: { preventDefault(): void }) {
    e.preventDefault();
    const payload: Record<string, unknown> = {
      salary_offered: parseFloat(form.salary_offered),
      currency: form.currency,
      start_date: form.start_date,
      expiry_date: form.expiry_date,
    };
    if (form.equity_percent) payload.equity_percent = parseFloat(form.equity_percent);
    if (form.signing_bonus) payload.signing_bonus = parseFloat(form.signing_bonus);
    if (form.notes) payload.notes = form.notes;
    fetcher.submit(payload, { method: "POST", encType: "application/json" });
  }

  function handleStatusUpdate(offerId: string, status: string) {
    statusFetcher.submit(
      { _action: "update_status", offer_id: offerId, status },
      { method: "POST", encType: "application/json" }
    );
  }

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50 dark:from-emerald-950/20 dark:via-green-950/20 dark:to-slate-950 flex items-center justify-center p-6">
        <Card className="max-w-lg w-full shadow-xl border border-emerald-100 dark:border-emerald-900/40">
          <CardContent className="pt-10 pb-10 text-center space-y-6">
            <div className="flex justify-center">
              <div className="rounded-full bg-emerald-100 dark:bg-emerald-900/30 p-4 ring-4 ring-emerald-50 dark:ring-emerald-900/10">
                <PartyPopper className="w-12 h-12 text-emerald-600 dark:text-emerald-400" />
              </div>
            </div>
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">Offer Extended!</h2>
              <p className="mt-2 text-slate-500 dark:text-slate-400">
                An offer of <span className="font-semibold text-emerald-700 dark:text-emerald-400">{formatCurrency(parseFloat(form.salary_offered), form.currency)}</span> has been sent to <span className="font-semibold text-slate-700 dark:text-slate-300">{application.data.applicant_name}</span>.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <Link to="/"><Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">Back to Listings</Button></Link>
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
            <PartyPopper className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />Extend Offer
          </span>
        </div>
      </header>

      {/* Emerald celebratory page banner */}
      <div className="bg-gradient-to-r from-emerald-50 to-green-50 dark:from-emerald-950/30 dark:to-green-950/30 border-b border-emerald-100 dark:border-emerald-900/40">
        <div className="max-w-3xl mx-auto px-6 py-6 flex items-center gap-4">
          <div className="rounded-xl bg-emerald-600 p-3 shadow-md shadow-emerald-200 dark:shadow-emerald-900/40 shrink-0">
            <PartyPopper className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">Extend an Offer</h1>
            <p className="mt-0.5 text-slate-500 dark:text-slate-400 text-sm">You're one step closer to making a great hire.</p>
          </div>
        </div>
      </div>

      <main className="max-w-3xl mx-auto px-6 py-8 space-y-6">
        {/* Applicant summary with emerald accent border */}
        <Card className="shadow-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="h-1.5 w-full bg-gradient-to-r from-emerald-400 to-green-500" />
          <CardContent className="pt-6 pb-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold mb-1">Candidate</p>
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100">{application.data.applicant_name}</h2>
                <p className="text-slate-500 text-sm mt-0.5">{application.data.applicant_email}</p>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{application.data.job_title}</span>
                  {application.data.department && <span className="text-slate-400"> · {application.data.department}</span>}
                </p>
              </div>
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize shrink-0 ${APP_STATUS_COLORS[application.data.status] ?? "bg-slate-100 text-slate-600"}`}>
                {application.data.status}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Existing offers */}
        {offers.length > 0 && (
          <Card className="shadow-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <CardHeader className="pb-4 border-l-4 border-l-emerald-400 rounded-tl-lg">
              <CardTitle className="text-base font-bold text-slate-800 dark:text-slate-200">Offer History</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {(offers as Offer[]).map((offer) => (
                <div key={offer.id} className="flex items-center justify-between gap-4 p-3 rounded-lg bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30">
                  <div className="space-y-0.5">
                    <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {formatCurrency(offer.data.salary_offered, offer.data.currency)}
                      {offer.data.equity_percent && <span className="text-slate-500 font-normal"> + {offer.data.equity_percent}% equity</span>}
                    </p>
                    <p className="text-xs text-slate-500">
                      Starts {new Date(offer.data.start_date).toLocaleDateString()} · Expires {new Date(offer.data.expiry_date).toLocaleDateString()}
                    </p>
                    {offer.data.responded_at && (
                      <p className="text-xs text-slate-400">Responded {new Date(offer.data.responded_at).toLocaleDateString()}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={`text-xs capitalize font-semibold border-0 ${STATUS_COLORS[offer.data.status] ?? ""}`}>{offer.data.status}</Badge>
                    {offer.data.status === "pending" && (
                      <div className="flex gap-1.5">
                        <Button size="sm" variant="outline" className="text-xs h-7 text-emerald-700 border-emerald-300 hover:bg-emerald-50 dark:text-emerald-400 dark:border-emerald-700 dark:hover:bg-emerald-950/40"
                          onClick={() => handleStatusUpdate(offer.id, "accepted")}>Accept</Button>
                        <Button size="sm" variant="outline" className="text-xs h-7 text-rose-600 border-rose-200 hover:bg-rose-50 dark:text-rose-400 dark:border-rose-800 dark:hover:bg-rose-950/40"
                          onClick={() => handleStatusUpdate(offer.id, "declined")}>Decline</Button>
                        <Button size="sm" variant="outline" className="text-xs h-7 text-slate-500 border-slate-200 hover:bg-slate-50 dark:border-slate-700"
                          onClick={() => handleStatusUpdate(offer.id, "rescinded")}>Rescind</Button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* New offer form — only if no active offer */}
        {!hasActiveOffer && (
          <form onSubmit={handleSubmit} noValidate>
            <div className="space-y-5">
              <Card className="shadow-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                <CardHeader className="pb-4 border-l-4 border-l-emerald-400 rounded-tl-lg">
                  <CardTitle className="text-base font-bold text-slate-800 dark:text-slate-200">Compensation</CardTitle>
                  <CardDescription>Define the financial terms of the offer.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-2 col-span-2">
                      <Label htmlFor="salary">Base Salary <span className="text-red-500">*</span></Label>
                      <Input id="salary" type="number" placeholder="120000" value={form.salary_offered} onChange={(e) => set("salary_offered", e.target.value)} required />
                    </div>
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
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="equity">Equity (%)</Label>
                      <Input id="equity" type="number" step="0.01" placeholder="0.25" value={form.equity_percent} onChange={(e) => set("equity_percent", e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="bonus">Signing Bonus</Label>
                      <Input id="bonus" type="number" placeholder="10000" value={form.signing_bonus} onChange={(e) => set("signing_bonus", e.target.value)} />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                <CardHeader className="pb-4 border-l-4 border-l-green-400 rounded-tl-lg">
                  <CardTitle className="text-base font-bold text-slate-800 dark:text-slate-200">Timeline</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="start">Start Date <span className="text-red-500">*</span></Label>
                      <Input id="start" type="date" value={form.start_date} onChange={(e) => set("start_date", e.target.value)} required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="expiry">Offer Expires <span className="text-red-500">*</span></Label>
                      <Input id="expiry" type="date" value={form.expiry_date} onChange={(e) => set("expiry_date", e.target.value)} required />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="notes">Notes</Label>
                    <Textarea id="notes" placeholder="Benefits summary, contingencies, special terms…" className="min-h-20 resize-none" value={form.notes} onChange={(e) => set("notes", e.target.value)} />
                  </div>
                </CardContent>
              </Card>

              {submitError && (
                <div className="flex items-start gap-3 rounded-lg border border-rose-200 bg-rose-50 dark:border-rose-800 dark:bg-rose-900/20 p-4">
                  <AlertCircle className="w-5 h-5 text-rose-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-semibold text-rose-700 dark:text-rose-400 text-sm">Failed to extend offer</p>
                    <p className="text-rose-600 dark:text-rose-300 text-sm">{submitError}</p>
                  </div>
                </div>
              )}

              <div className="pb-8">
                <Button
                  type="submit"
                  disabled={isSubmitting || !form.salary_offered || !form.start_date || !form.expiry_date}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm shadow-emerald-100 dark:shadow-emerald-900/30 disabled:opacity-50"
                  size="lg"
                >
                  {isSubmitting ? (
                    <span className="flex items-center gap-2">
                      <span className="inline-block w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />Extending Offer…
                    </span>
                  ) : "Extend Offer"}
                </Button>
              </div>
            </div>
          </form>
        )}

        {hasActiveOffer && (
          <div className="flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-900/20 p-4">
            <CheckCircle className="w-5 h-5 text-emerald-500 mt-0.5 shrink-0" />
            <p className="text-emerald-700 dark:text-emerald-400 text-sm font-medium">An active offer exists for this candidate. Rescind it above before extending a new one.</p>
          </div>
        )}
      </main>
    </div>
  );
}
