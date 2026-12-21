import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { enroll } from "../lib/api";
import { readUtmParams } from "../lib/utm";
import { detectTimeZone } from "../lib/timezones";
import TimeZoneSelect from "./TimeZoneSelect";

type EnrollFormProps = {
  idPrefix?: string;
};

export default function EnrollForm({ idPrefix = "enroll" }: EnrollFormProps) {
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [timezone, setTimezone] = useState(() => detectTimeZone());
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [confirmedEmail, setConfirmedEmail] = useState("");
  const [message, setMessage] = useState("");

  async function submitEnrollment() {
    setError("");
    setPending(true);
    try {
      const utm = readUtmParams();
      const result = await enroll({
        firstName: firstName.trim(),
        email: email.trim(),
        company,
        timezone,
        ...utm,
      });
      setConfirmedEmail(result.email || email.trim());
      setMessage(result.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start the class.");
    } finally {
      setPending(false);
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await submitEnrollment();
  }

  if (confirmedEmail) {
    return (
      <div className="w-full rounded-2xl border border-bronze/30 bg-charcoal-2 p-6 text-cream shadow-[0_24px_70px_rgba(0,0,0,0.45)]">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-bronze">
          Check your inbox
        </p>
        <h3 className="mt-2 font-serif text-3xl text-cream">Confirm your email to unlock Day 1.</h3>
        <p className="mt-2 text-sm text-cream/70">
          {message} Sent to <span className="text-cream">{confirmedEmail}</span>.
        </p>
        <button
          type="button"
          disabled={pending}
          onClick={() => {
            void submitEnrollment();
          }}
          className="mt-4 h-11 w-full rounded-full bg-bronze px-5 text-sm font-semibold text-charcoal transition hover:bg-bronze-2 disabled:opacity-70"
        >
          {pending ? "Sending..." : "Resend confirmation email"}
        </button>
        {error ? <p className="mt-3 text-sm text-bronze-2">{error}</p> : null}
      </div>
    );
  }

  const firstId = idPrefix + "-first-name";
  const emailId = idPrefix + "-email";
  const companyId = idPrefix + "-company";

  return (
    <form
      onSubmit={onSubmit}
      className="w-full rounded-2xl border border-white/12 bg-charcoal-2/95 p-5 shadow-[0_24px_70px_rgba(0,0,0,0.5)] sm:p-6"
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="sr-only" htmlFor={firstId}>
            First name
          </label>
          <input
            id={firstId}
            required
            name="firstName"
            placeholder="First name"
            autoComplete="given-name"
            value={firstName}
            onChange={(event) => setFirstName(event.target.value)}
            className="h-12 w-full rounded-xl border border-white/12 bg-charcoal px-4 text-sm text-cream placeholder:text-cream/40 focus:border-bronze focus:outline-none"
          />
        </div>
        <div>
          <label className="sr-only" htmlFor={emailId}>
            Email address
          </label>
          <input
            id={emailId}
            required
            type="email"
            name="email"
            placeholder="Email address"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="h-12 w-full rounded-xl border border-white/12 bg-charcoal px-4 text-sm text-cream placeholder:text-cream/40 focus:border-bronze focus:outline-none"
          />
        </div>
      </div>

      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
        <label htmlFor={companyId}>
          Company
          <input
            id={companyId}
            name="company"
            tabIndex={-1}
            autoComplete="off"
            value={company}
            onChange={(event) => setCompany(event.target.value)}
          />
        </label>
      </div>

      <TimeZoneSelect
        id={idPrefix + "-timezone"}
        value={timezone}
        onChange={setTimezone}
        disabled={pending}
      />

      <button
        type="submit"
        disabled={pending}
        className="mt-3 h-12 w-full rounded-full bg-bronze px-6 text-sm font-semibold tracking-[0.04em] text-charcoal transition hover:bg-bronze-2 disabled:opacity-70"
      >
        {pending ? "Sending your link..." : "Start Day 1 Free"}
      </button>

      <p className="mt-3 text-center text-xs text-cream/55">
        Free 5-day class · 13-page PDF workbook included · Opt out in one click.{" "}
        <Link
          to="/privacy#california"
          className="underline decoration-bronze/60 underline-offset-2 hover:text-cream"
        >
          CA Privacy
        </Link>{" "}
        &amp;{" "}
        <Link
          to="/terms"
          className="underline decoration-bronze/60 underline-offset-2 hover:text-cream"
        >
          Terms
        </Link>
        .
      </p>
      {error ? <p className="mt-2.5 text-center text-sm text-bronze-2">{error}</p> : null}
    </form>
  );
}
