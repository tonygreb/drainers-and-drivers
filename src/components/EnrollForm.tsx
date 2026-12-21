import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { enroll } from "../lib/api";
import { readUtmParams } from "../lib/utm";

type EnrollFormProps = {
  idPrefix?: string;
};

export default function EnrollForm({ idPrefix = "enroll" }: EnrollFormProps) {
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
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
        ...utm,
      });
      setConfirmedEmail(result.email || email.trim());
      setMessage(result.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start the course.");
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
      <div className="mx-auto w-full max-w-lg rounded-3xl border border-white/10 bg-charcoal-2 p-5 text-cream shadow-[0_20px_60px_rgba(0,0,0,0.25)] sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-bronze-2">
          Almost there
        </p>
        <h2 className="mt-3 font-serif text-3xl">Check your inbox to confirm your email.</h2>
        <p className="mt-3 text-sm leading-6 text-cream/75">
          {message} We sent the link to {confirmedEmail}. Day 1 opens after you confirm.
        </p>
        <button
          type="button"
          disabled={pending}
          onClick={() => {
            void submitEnrollment();
          }}
          className="mt-5 h-11 w-full rounded-full bg-bronze px-5 text-sm font-semibold text-charcoal transition hover:bg-bronze-2 disabled:opacity-70"
        >
          {pending ? "Sending..." : "Resend confirmation email"}
        </button>
        {error ? <p className="mt-3 text-sm text-bronze-2">{error}</p> : null}
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="mx-auto w-full max-w-lg rounded-3xl border border-white/10 bg-charcoal-2 p-5 shadow-[0_20px_60px_rgba(0,0,0,0.25)] sm:p-6"
    >
      <div className="grid gap-4">
        <label className="block text-sm text-cream/80" htmlFor={`${idPrefix}-first-name`}>
          First name
          <input
            id={`${idPrefix}-first-name`}
            required
            name="firstName"
            autoComplete="given-name"
            value={firstName}
            onChange={(event) => setFirstName(event.target.value)}
            className="mt-2 h-11 w-full rounded-2xl border border-white/10 bg-charcoal px-4 text-cream outline-none"
          />
        </label>
        <label className="block text-sm text-cream/80" htmlFor={`${idPrefix}-email`}>
          Email address
          <input
            id={`${idPrefix}-email`}
            required
            type="email"
            name="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mt-2 h-11 w-full rounded-2xl border border-white/10 bg-charcoal px-4 text-cream outline-none"
          />
        </label>
      </div>
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
        <label htmlFor={`${idPrefix}-company`}>
          Company
          <input
            id={`${idPrefix}-company`}
            name="company"
            tabIndex={-1}
            autoComplete="off"
            value={company}
            onChange={(event) => setCompany(event.target.value)}
          />
        </label>
      </div>
      <button
        type="submit"
        disabled={pending}
        className="mt-5 h-11 w-full rounded-full bg-bronze px-5 text-sm font-semibold text-charcoal transition hover:bg-bronze-2 disabled:opacity-70"
      >
        {pending ? "Sending confirmation..." : "Start Day 1"}
      </button>
      <p className="mt-3 text-sm text-cream/65">
        Free 5-day course. Confirm your email to open Day 1. One email a day after that. Opt out in
        one click anytime.
      </p>
      <p className="mt-2 text-xs leading-5 text-cream/55">
        Notice at Collection: see{" "}
        <Link to="/privacy#california" className="underline decoration-bronze/70 underline-offset-2 hover:text-cream">
          Your California Privacy Rights
        </Link>{" "}
        and{" "}
        <Link to="/terms" className="underline decoration-bronze/70 underline-offset-2 hover:text-cream">
          Terms & Disclaimer
        </Link>
        .
      </p>
      {error ? <p className="mt-3 text-sm text-bronze-2">{error}</p> : null}
    </form>
  );
}
