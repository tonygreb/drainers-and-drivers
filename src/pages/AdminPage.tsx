import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import Layout from "../components/Layout.tsx";

type AdminEnrollment = {
  id: string;
  email: string;
  first_name: string | null;
  confirmed_at: string | null;
  timezone: string;
  created_at: string;
  current_day_unlocked: number;
  last_day_emailed: number;
  unsubscribed: boolean;
  suppressed: boolean;
  emails_sent_count: number;
};

type AdminUnsubscribed = {
  id: string;
  email: string;
  reason: string | null;
  source: string | null;
  unsubscribed_at: string;
};

type AdminSuppressed = {
  id: string;
  email: string;
  reason: string | null;
  event_type: string | null;
  suppressed_at: string;
};

type AdminEmailLog = {
  id: string;
  enrollment_id: string | null;
  email: string;
  day_number: number | null;
  template_key: string | null;
  subject: string | null;
  resend_email_id: string | null;
  status: string;
  error: string | null;
  sent_at: string;
};

type AdminTemplate = {
  template_key: string;
  label: string;
  schedule: string;
  subject: string;
  body_text: string;
  default_subject: string;
  default_body_text: string;
  customized: boolean;
  updated_at: string | null;
};

type OverviewData = {
  adminEmail: string;
  counts: {
    total: number;
    confirmed: number;
    unsubscribed: number;
    suppressed: number;
    emailsSent: number;
  };
  enrollments: AdminEnrollment[];
  unsubscribed: AdminUnsubscribed[];
  suppressed: AdminSuppressed[];
  emailLog: AdminEmailLog[];
  templates: AdminTemplate[];
};

type TabKey = "subscribers" | "templates" | "compliance";

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function csvCell(value: unknown): string {
  const str = String(value ?? "");
  if (/[",\r\n]/.test(str)) {
    return `"${str.replaceAll('"', '""')}"`;
  }
  return str;
}

function downloadCsv(filename: string, headers: string[], rows: unknown[][]) {
  const lines = [
    headers.map(csvCell).join(","),
    ...rows.map((row) => row.map(csvCell).join(",")),
  ];
  const blob = new Blob([lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function authErrorCopy(code: string | null): string {
  if (code === "used") return "That login link has already been used. Request a fresh link below.";
  if (code === "invalid") return "That login link is invalid or expired. Request a fresh link below.";
  if (code === "unavailable") return "Admin sign-in is temporarily unavailable.";
  return "";
}

export default function AdminPage() {
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [authed, setAuthed] = useState(false);

  // Login state
  const [linkPending, setLinkPending] = useState(false);
  const [linkMessage, setLinkMessage] = useState("");
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [password, setPassword] = useState("");
  const [pwPending, setPwPending] = useState(false);
  const [authError, setAuthError] = useState(() => authErrorCopy(params.get("error")));

  // Dashboard state
  const [tab, setTab] = useState<TabKey>("subscribers");
  const [search, setSearch] = useState("");
  const [actionNotice, setActionNotice] = useState("");
  const [actionError, setActionError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  // Template drafts keyed by template_key
  const [drafts, setDrafts] = useState<Record<string, { subject: string; body_text: string }>>({});
  const [templateBusy, setTemplateBusy] = useState<string | null>(null);
  const [templateMessage, setTemplateMessage] = useState<Record<string, string>>({});

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/overview", { credentials: "include" });
      if (res.status === 401) {
        setAuthed(false);
        setData(null);
        return;
      }
      const json = (await res.json()) as OverviewData & { error?: string };
      if (!res.ok) {
        setActionError(json.error || "Could not load admin dashboard.");
        return;
      }
      setData(json);
      setAuthed(true);
      const nextDrafts: Record<string, { subject: string; body_text: string }> = {};
      for (const t of json.templates) {
        nextDrafts[t.template_key] = { subject: t.subject, body_text: t.body_text };
      }
      setDrafts(nextDrafts);
      if (params.has("error")) {
        setParams({}, { replace: true });
      }
    } catch {
      setActionError("Could not reach the admin server.");
    } finally {
      setLoading(false);
    }
  }, [params, setParams]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  async function requestMagicLink() {
    setAuthError("");
    setLinkMessage("");
    setLinkPending(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "request_link" }),
      });
      const json = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setAuthError(json.error || "Could not send login link.");
      } else {
        setLinkMessage(json.message || "Check your inbox for a one-time login link.");
      }
    } catch {
      setAuthError("Could not send login link.");
    } finally {
      setLinkPending(false);
    }
  }

  async function submitPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAuthError("");
    setPwPending(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "login", password }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setAuthError(json.error || "Invalid password.");
      } else {
        setPassword("");
        await loadOverview();
      }
    } catch {
      setAuthError("Could not sign in.");
    } finally {
      setPwPending(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/auth", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    });
    setAuthed(false);
    setData(null);
  }

  async function runSubscriberAction(
    key: string,
    payload: Record<string, unknown>,
    successMsg: string,
  ) {
    setActionError("");
    setActionNotice("");
    setBusyId(key);
    try {
      const res = await fetch("/api/admin/subscribers", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setActionError(json.error || "Could not complete that action.");
      } else {
        setActionNotice(successMsg);
        await loadOverview();
      }
    } catch {
      setActionError("Could not complete that action.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleTemplateAction(
    templateKey: string,
    action: "save" | "reset" | "send_test",
  ) {
    setTemplateBusy(`${templateKey}:${action}`);
    setTemplateMessage((prev) => ({ ...prev, [templateKey]: "" }));
    const draft = drafts[templateKey];
    try {
      const res = await fetch("/api/admin/templates", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          templateKey,
          subject: draft?.subject,
          bodyText: draft?.body_text,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        sentTo?: string;
      };
      if (!res.ok || !json.ok) {
        setTemplateMessage((prev) => ({
          ...prev,
          [templateKey]: json.error || "Action failed.",
        }));
      } else if (action === "save") {
        setTemplateMessage((prev) => ({ ...prev, [templateKey]: "Saved." }));
        await loadOverview();
      } else if (action === "reset") {
        setTemplateMessage((prev) => ({ ...prev, [templateKey]: "Restored to default." }));
        await loadOverview();
      } else {
        setTemplateMessage((prev) => ({
          ...prev,
          [templateKey]: `Test email sent to ${json.sentTo ?? "admin"}.`,
        }));
      }
    } catch {
      setTemplateMessage((prev) => ({ ...prev, [templateKey]: "Request failed." }));
    } finally {
      setTemplateBusy(null);
    }
  }

  const filteredEnrollments = useMemo(() => {
    if (!data) return [];
    const q = search.trim().toLowerCase();
    if (!q) return data.enrollments;
    return data.enrollments.filter(
      (e) =>
        e.email.toLowerCase().includes(q) ||
        (e.first_name ?? "").toLowerCase().includes(q) ||
        e.timezone.toLowerCase().includes(q),
    );
  }, [data, search]);

  function exportSubscribersCsv() {
    if (!data) return;
    downloadCsv(
      "drainers-and-drivers-subscribers.csv",
      [
        "Email",
        "First Name",
        "Confirmed At",
        "Time Zone",
        "Enrolled At",
        "Day Unlocked",
        "Emails Sent",
        "Unsubscribed",
        "Suppressed",
      ],
      data.enrollments.map((e) => [
        e.email,
        e.first_name ?? "",
        e.confirmed_at ?? "",
        e.timezone,
        e.created_at,
        e.current_day_unlocked,
        e.emails_sent_count,
        e.unsubscribed ? "yes" : "no",
        e.suppressed ? "yes" : "no",
      ]),
    );
  }

  function exportComplianceCsv(kind: "unsubscribed" | "suppressed") {
    if (!data) return;
    if (kind === "unsubscribed") {
      downloadCsv(
        "drainers-and-drivers-unsubscribed.csv",
        ["Email", "Reason", "Source", "Unsubscribed At"],
        data.unsubscribed.map((u) => [u.email, u.reason ?? "", u.source ?? "", u.unsubscribed_at]),
      );
    } else {
      downloadCsv(
        "drainers-and-drivers-suppressed.csv",
        ["Email", "Reason", "Event Type", "Suppressed At"],
        data.suppressed.map((s) => [s.email, s.reason ?? "", s.event_type ?? "", s.suppressed_at]),
      );
    }
  }

  return (
    <Layout dark>
      <div className="mx-auto max-w-6xl px-5 py-10 sm:py-14">
        {loading && !authed ? (
          <p className="text-center text-sm text-cream/65">Loading admin...</p>
        ) : !authed ? (
          <div className="mx-auto w-full max-w-md rounded-2xl border border-white/12 bg-charcoal-2 p-6 text-cream shadow-[0_24px_60px_rgba(0,0,0,0.45)] sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-bronze">
              Drainers and Drivers Admin
            </p>
            <h1 className="mt-2 font-serif text-3xl text-cream">Sign in to manage the class</h1>
            <p className="mt-2 text-sm text-cream/70">
              Send a one-time login link straight to your admin inbox, or sign in with your admin password.
            </p>

            {authError ? (
              <p className="mt-4 rounded-xl border border-bronze/40 bg-bronze/10 px-3.5 py-2.5 text-sm text-bronze-2">
                {authError}
              </p>
            ) : null}

            {linkMessage ? (
              <p className="mt-4 rounded-xl border border-white/15 bg-charcoal px-3.5 py-2.5 text-sm text-cream">
                {linkMessage}
              </p>
            ) : null}

            <button
              type="button"
              disabled={linkPending}
              onClick={() => {
                void requestMagicLink();
              }}
              className="mt-6 h-12 w-full rounded-full bg-bronze px-5 text-sm font-semibold text-charcoal transition hover:bg-bronze-2 disabled:opacity-70"
            >
              {linkPending ? "Sending login link..." : "Email me a one-time login link"}
            </button>

            <div className="mt-5 border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={() => setShowPasswordForm((prev) => !prev)}
                className="text-xs font-medium uppercase tracking-[0.14em] text-cream/65 hover:text-cream"
              >
                {showPasswordForm ? "Hide password sign-in" : "Sign in with password instead"}
              </button>

              {showPasswordForm ? (
                <form onSubmit={submitPassword} className="mt-3 grid gap-3">
                  <label className="sr-only" htmlFor="admin-password">
                    Admin password
                  </label>
                  <input
                    id="admin-password"
                    type="password"
                    required
                    autoComplete="current-password"
                    placeholder="Admin password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-11 w-full rounded-xl border border-white/15 bg-charcoal px-4 text-sm text-cream placeholder:text-cream/40 focus:border-bronze focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={pwPending}
                    className="h-11 rounded-full border border-bronze/60 bg-transparent px-5 text-sm font-semibold text-bronze transition hover:bg-bronze hover:text-charcoal disabled:opacity-70"
                  >
                    {pwPending ? "Signing in..." : "Sign in with password"}
                  </button>
                </form>
              ) : null}
            </div>
          </div>
        ) : data ? (
          <div>
            {/* Top bar */}
            <div className="flex flex-col gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-bronze">
                  Drainers and Drivers Admin
                </p>
                <h1 className="mt-1 font-serif text-4xl text-cream">Course Manager</h1>
                <p className="mt-1 text-sm text-cream/60">
                  Manage subscribers, customize the 11-email sequence, and review compliance logs.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    void loadOverview();
                  }}
                  className="rounded-full border border-white/15 px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-cream/80 transition hover:border-bronze hover:text-cream"
                >
                  Refresh
                </button>
                <button
                  type="button"
                  onClick={() => {
                    void handleLogout();
                  }}
                  className="rounded-full border border-bronze/40 px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-bronze transition hover:bg-bronze hover:text-charcoal"
                >
                  Sign out
                </button>
              </div>
            </div>

            {/* Metric cards */}
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
              {[
                { label: "Total Sign-Ups", value: data.counts.total },
                { label: "Confirmed", value: data.counts.confirmed },
                { label: "Unsubscribed", value: data.counts.unsubscribed },
                { label: "Suppressed", value: data.counts.suppressed },
                { label: "Emails Sent", value: data.counts.emailsSent },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-white/10 bg-charcoal-2 p-4"
                >
                  <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-cream/55">
                    {stat.label}
                  </p>
                  <p className="mt-2 font-serif text-3xl text-cream">{stat.value}</p>
                </div>
              ))}
            </div>

            {/* Tabs */}
            <div className="mt-8 flex flex-wrap gap-2 border-b border-white/10 pb-3">
              {(
                [
                  { key: "subscribers", label: "Subscribers" },
                  { key: "templates", label: "Email Sequence (11)" },
                  { key: "compliance", label: "Compliance & Log" },
                ] as { key: TabKey; label: string }[]
              ).map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setTab(item.key)}
                  className={
                    tab === item.key
                      ? "rounded-full bg-bronze px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-charcoal"
                      : "rounded-full border border-white/12 px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-cream/70 hover:border-bronze/50 hover:text-cream"
                  }
                >
                  {item.label}
                </button>
              ))}
            </div>

            {actionNotice ? (
              <p className="mt-4 rounded-xl border border-bronze/40 bg-bronze/10 px-4 py-2.5 text-sm text-cream">
                {actionNotice}
              </p>
            ) : null}
            {actionError ? (
              <p className="mt-4 rounded-xl border border-bronze/60 bg-charcoal-2 px-4 py-2.5 text-sm text-bronze-2">
                {actionError}
              </p>
            ) : null}

            {/* SUBSCRIBERS TAB */}
            {tab === "subscribers" ? (
              <section className="mt-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <input
                    type="search"
                    placeholder="Search by email, first name, or time zone..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="h-11 w-full rounded-xl border border-white/12 bg-charcoal-2 px-4 text-sm text-cream placeholder:text-cream/40 focus:border-bronze focus:outline-none sm:max-w-sm"
                  />
                  <button
                    type="button"
                    onClick={exportSubscribersCsv}
                    className="h-11 rounded-full border border-white/15 px-5 text-xs font-semibold uppercase tracking-[0.12em] text-cream/85 transition hover:border-bronze hover:text-cream"
                  >
                    Export CSV
                  </button>
                </div>

                {filteredEnrollments.length === 0 ? (
                  <p className="mt-8 rounded-2xl border border-white/10 bg-charcoal-2 p-6 text-sm text-cream/65">
                    No subscribers match your search yet.
                  </p>
                ) : (
                  <div className="mt-5 space-y-3">
                    {filteredEnrollments.map((sub) => (
                      <article
                        key={sub.id}
                        className="rounded-2xl border border-white/10 bg-charcoal-2 p-4 sm:p-5"
                      >
                        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="truncate font-medium text-cream">{sub.email}</p>
                              {sub.confirmed_at ? (
                                <span className="rounded-full bg-bronze/20 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-bronze">
                                  Confirmed
                                </span>
                              ) : (
                                <span className="rounded-full border border-white/15 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-cream/60">
                                  Pending
                                </span>
                              )}
                              {sub.unsubscribed ? (
                                <span className="rounded-full border border-bronze/50 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-bronze-2">
                                  Unsubscribed
                                </span>
                              ) : null}
                              {sub.suppressed ? (
                                <span className="rounded-full border border-red-400/50 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-red-300">
                                  Suppressed
                                </span>
                              ) : null}
                            </div>
                            <p className="mt-1 text-xs text-cream/60">
                              {sub.first_name || "No name"} · {sub.timezone} · Day{" "}
                              {sub.current_day_unlocked} unlocked · {sub.emails_sent_count} emails
                              sent · Enrolled {formatDate(sub.created_at)}
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {sub.confirmed_at && !sub.unsubscribed && !sub.suppressed ? (
                              <button
                                type="button"
                                disabled={busyId === `signin:${sub.id}`}
                                onClick={() => {
                                  void runSubscriberAction(
                                    `signin:${sub.id}`,
                                    { action: "resend_signin", enrollmentId: sub.id },
                                    `Sent a fresh sign-in link to ${sub.email}.`,
                                  );
                                }}
                                className="rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-medium text-cream/85 hover:border-bronze hover:text-cream disabled:opacity-60"
                              >
                                Resend Sign-In
                              </button>
                            ) : null}
                            {!sub.unsubscribed ? (
                              <button
                                type="button"
                                disabled={busyId === `unsub:${sub.id}`}
                                onClick={() => {
                                  void runSubscriberAction(
                                    `unsub:${sub.id}`,
                                    { action: "unsubscribe", email: sub.email },
                                    `Unsubscribed ${sub.email}.`,
                                  );
                                }}
                                className="rounded-full border border-bronze/40 px-3.5 py-1.5 text-xs font-medium text-bronze hover:bg-bronze hover:text-charcoal disabled:opacity-60"
                              >
                                Unsubscribe
                              </button>
                            ) : null}
                            <button
                              type="button"
                              disabled={busyId === `del:${sub.id}`}
                              onClick={() => {
                                if (
                                  !window.confirm(
                                    `Delete enrollment and email log for ${sub.email}?`,
                                  )
                                ) {
                                  return;
                                }
                                void runSubscriberAction(
                                  `del:${sub.id}`,
                                  { action: "delete_enrollment", enrollmentId: sub.id },
                                  `Deleted enrollment for ${sub.email}.`,
                                );
                              }}
                              className="rounded-full border border-white/12 px-3.5 py-1.5 text-xs font-medium text-cream/65 hover:border-red-400/60 hover:text-red-300 disabled:opacity-60"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            ) : null}

            {/* EMAIL SEQUENCE TAB */}
            {tab === "templates" ? (
              <section className="mt-6 space-y-5">
                <p className="text-sm text-cream/65">
                  Edit the subject or body paragraphs for any email below. The branded wrapper,
                  personalized greeting, course button, and one-click unsubscribe footer are always
                  applied automatically so compliance stays intact.
                </p>
                {data.templates.map((t, index) => {
                  const draft = drafts[t.template_key] ?? {
                    subject: t.subject,
                    body_text: t.body_text,
                  };
                  const msg = templateMessage[t.template_key];
                  return (
                    <article
                      key={t.template_key}
                      className="rounded-2xl border border-white/10 bg-charcoal-2 p-5"
                    >
                      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-bronze">
                            {String(index + 1).padStart(2, "0")} · {t.schedule}
                          </p>
                          <h2 className="mt-0.5 font-serif text-2xl text-cream">{t.label}</h2>
                        </div>
                        <span className="text-xs text-cream/55">
                          {t.customized
                            ? `Customized (${formatDate(t.updated_at)})`
                            : "Using default copy"}
                        </span>
                      </div>

                      <div className="mt-4 grid gap-3">
                        <div>
                          <label
                            htmlFor={`subj-${t.template_key}`}
                            className="mb-1 block text-[11px] font-medium uppercase tracking-[0.14em] text-cream/60"
                          >
                            Subject line
                          </label>
                          <input
                            id={`subj-${t.template_key}`}
                            type="text"
                            maxLength={200}
                            value={draft.subject}
                            onChange={(e) =>
                              setDrafts((prev) => ({
                                ...prev,
                                [t.template_key]: { ...draft, subject: e.target.value },
                              }))
                            }
                            className="h-11 w-full rounded-xl border border-white/12 bg-charcoal px-3.5 text-sm text-cream focus:border-bronze focus:outline-none"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor={`body-${t.template_key}`}
                            className="mb-1 block text-[11px] font-medium uppercase tracking-[0.14em] text-cream/60"
                          >
                            Body paragraphs (separate paragraphs with a blank line)
                          </label>
                          <textarea
                            id={`body-${t.template_key}`}
                            rows={5}
                            value={draft.body_text}
                            onChange={(e) =>
                              setDrafts((prev) => ({
                                ...prev,
                                [t.template_key]: { ...draft, body_text: e.target.value },
                              }))
                            }
                            className="w-full rounded-xl border border-white/12 bg-charcoal p-3.5 text-sm leading-relaxed text-cream focus:border-bronze focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          disabled={templateBusy === `${t.template_key}:save`}
                          onClick={() => {
                            void handleTemplateAction(t.template_key, "save");
                          }}
                          className="rounded-full bg-bronze px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-charcoal transition hover:bg-bronze-2 disabled:opacity-60"
                        >
                          {templateBusy === `${t.template_key}:save` ? "Saving..." : "Save"}
                        </button>
                        <button
                          type="button"
                          disabled={templateBusy === `${t.template_key}:send_test`}
                          onClick={() => {
                            void handleTemplateAction(t.template_key, "send_test");
                          }}
                          className="rounded-full border border-white/15 px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-cream/85 transition hover:border-bronze hover:text-cream disabled:opacity-60"
                        >
                          {templateBusy === `${t.template_key}:send_test`
                            ? "Sending..."
                            : `Send Test to ${data.adminEmail}`}
                        </button>
                        {t.customized ? (
                          <button
                            type="button"
                            disabled={templateBusy === `${t.template_key}:reset`}
                            onClick={() => {
                              void handleTemplateAction(t.template_key, "reset");
                            }}
                            className="rounded-full border border-white/12 px-4 py-2 text-xs font-medium text-cream/65 hover:border-bronze/50 hover:text-cream disabled:opacity-60"
                          >
                            Reset to Default
                          </button>
                        ) : null}
                        {msg ? <span className="text-xs text-bronze-2">{msg}</span> : null}
                      </div>
                    </article>
                  );
                })}
              </section>
            ) : null}

            {/* COMPLIANCE & LOG TAB */}
            {tab === "compliance" ? (
              <section className="mt-6 space-y-8">
                <div className="grid gap-6 lg:grid-cols-2">
                  {/* Unsubscribed */}
                  <div className="rounded-2xl border border-white/10 bg-charcoal-2 p-5">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-serif text-2xl text-cream">
                        Unsubscribed ({data.unsubscribed.length})
                      </h2>
                      <button
                        type="button"
                        onClick={() => exportComplianceCsv("unsubscribed")}
                        className="rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-medium text-cream/80 hover:border-bronze"
                      >
                        Export CSV
                      </button>
                    </div>
                    {data.unsubscribed.length === 0 ? (
                      <p className="mt-4 text-sm text-cream/55">No unsubscribed addresses.</p>
                    ) : (
                      <ul className="mt-4 space-y-2.5 text-sm">
                        {data.unsubscribed.map((u) => (
                          <li
                            key={u.id}
                            className="rounded-xl border border-white/8 bg-charcoal px-3.5 py-2.5"
                          >
                            <p className="font-medium text-cream">{u.email}</p>
                            <p className="text-xs text-cream/55">
                              {u.reason || "unsubscribed"} · {u.source || "—"} ·{" "}
                              {formatDate(u.unsubscribed_at)}
                            </p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Suppressed */}
                  <div className="rounded-2xl border border-white/10 bg-charcoal-2 p-5">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-serif text-2xl text-cream">
                        Suppressed ({data.suppressed.length})
                      </h2>
                      <button
                        type="button"
                        onClick={() => exportComplianceCsv("suppressed")}
                        className="rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-medium text-cream/80 hover:border-bronze"
                      >
                        Export CSV
                      </button>
                    </div>
                    {data.suppressed.length === 0 ? (
                      <p className="mt-4 text-sm text-cream/55">No suppressed addresses.</p>
                    ) : (
                      <ul className="mt-4 space-y-2.5 text-sm">
                        {data.suppressed.map((s) => (
                          <li
                            key={s.id}
                            className="rounded-xl border border-white/8 bg-charcoal px-3.5 py-2.5"
                          >
                            <p className="font-medium text-cream">{s.email}</p>
                            <p className="text-xs text-cream/55">
                              {s.reason || "suppressed"} · {s.event_type || "—"} ·{" "}
                              {formatDate(s.suppressed_at)}
                            </p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                {/* Delivery Log */}
                <div className="rounded-2xl border border-white/10 bg-charcoal-2 p-5">
                  <h2 className="font-serif text-2xl text-cream">
                    Recent Delivery Log (Last {data.emailLog.length})
                  </h2>
                  {data.emailLog.length === 0 ? (
                    <p className="mt-4 text-sm text-cream/55">No emails logged yet.</p>
                  ) : (
                    <div className="mt-4 overflow-x-auto">
                      <table className="w-full text-left text-xs text-cream/80">
                        <thead className="border-b border-white/10 text-[11px] uppercase tracking-[0.12em] text-cream/55">
                          <tr>
                            <th className="py-2 pr-4">Time</th>
                            <th className="py-2 pr-4">Recipient</th>
                            <th className="py-2 pr-4">Template</th>
                            <th className="py-2 pr-4">Subject</th>
                            <th className="py-2">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/8">
                          {data.emailLog.map((row) => (
                            <tr key={row.id}>
                              <td className="whitespace-nowrap py-2.5 pr-4 text-cream/60">
                                {formatDate(row.sent_at)}
                              </td>
                              <td className="py-2.5 pr-4 font-medium text-cream">{row.email}</td>
                              <td className="whitespace-nowrap py-2.5 pr-4 text-bronze">
                                {row.template_key || `day ${row.day_number ?? "—"}`}
                              </td>
                              <td className="py-2.5 pr-4">{row.subject || "—"}</td>
                              <td className="whitespace-nowrap py-2.5">
                                {row.status === "sent" ? (
                                  <span className="text-cream/80">Sent</span>
                                ) : (
                                  <span className="text-red-300">
                                    {row.status}
                                    {row.error ? `: ${row.error}` : ""}
                                  </span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </section>
            ) : null}
          </div>
        ) : null}
      </div>
    </Layout>
  );
}
