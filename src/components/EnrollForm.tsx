import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { enroll } from "../lib/api";
import { saveWelcomeOffer } from "../pages/WelcomePage";
import { readUtmParams } from "../lib/utm";
import { detectTimeZone } from "../lib/timezones";
import TimeZoneSelect from "./TimeZoneSelect";

type EnrollFormProps = {
  idPrefix?: string;
  submitLabel?: string;
};

export default function EnrollForm({ idPrefix = "enroll", submitLabel = "Start Day 1 Free" }: EnrollFormProps) {
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [timezone, setTimezone] = useState(() => detectTimeZone());
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const navigate = useNavigate();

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
      saveWelcomeOffer({
        email: result.email || email.trim(),
        message: result.message,
        code: result.journalBonusCode,
        claimUrl: result.journalClaimUrl,
        preview: false,
      });
      navigate("/welcome");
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

  const firstId = idPrefix + "-first-name";
  const emailId = idPrefix + "-email";
  const companyId = idPrefix + "-company";

  return (
    <form
      onSubmit={onSubmit}
      className="relative w-full bg-paper p-0"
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
            className="h-12 w-full rounded-xl border border-line bg-paper px-4 text-sm text-ink placeholder:text-muted/70 focus:border-blue focus:outline-none"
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
            className="h-12 w-full rounded-xl border border-line bg-paper px-4 text-sm text-ink placeholder:text-muted/70 focus:border-blue focus:outline-none"
          />
        </div>
      </div>

      <div className="dd-hp" aria-hidden="true">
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
        className="mt-3 h-12 w-full rounded-full bg-blue px-6 text-sm font-semibold tracking-[0.04em] text-white transition hover:bg-blue-2 disabled:opacity-70"
      >
        {pending ? "Sending your link..." : submitLabel}
      </button>

      <p className="mt-3 text-center text-xs text-muted">
        By enrolling, you confirm you are 13 or older and agree to our{" "}
        <Link
          to="/privacy#california"
          className="underline decoration-blue/60 underline-offset-2 hover:text-ink"
        >
          Privacy Policy
        </Link>{" "}
        and{" "}
        <Link
          to="/terms"
          className="underline decoration-blue/60 underline-offset-2 hover:text-ink"
        >
          Terms
        </Link>
        . Free 5-day class with the companion workbook included. Opt out in one click.
      </p>
      {error ? <p className="mt-2.5 text-center text-sm text-blue">{error}</p> : null}
    </form>
  );
}
