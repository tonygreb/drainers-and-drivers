import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { requestSignIn } from "../lib/api";

type CourseLockProps = {
  notice?: string;
};

export default function CourseLock({ notice }: CourseLockProps) {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      const result = await requestSignIn({ email: email.trim(), company });
      setMessage(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send a sign-in link.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-md rounded-2xl border border-white/12 bg-charcoal-2 p-6 text-cream shadow-[0_24px_60px_rgba(0,0,0,0.45)] sm:p-8">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-bronze">
        Tony Grebmeier
      </p>
      <h1 className="mt-2 font-serif text-3xl text-cream">Unlock your course</h1>
      <p className="mt-2 text-sm text-cream/70">Confirm your email, or request a sign-in link.</p>
      {notice ? <p className="mt-3 text-sm text-bronze-2">{notice}</p> : null}

      {message ? (
        <p className="mt-5 text-sm text-cream">{message}</p>
      ) : (
        <form onSubmit={onSubmit} className="mt-5 grid gap-3">
          <label className="block text-xs font-medium uppercase tracking-[0.14em] text-cream/70" htmlFor="course-signin-email">
            Confirmed email address
            <input
              id="course-signin-email"
              required
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-2 h-11 w-full rounded-xl border border-white/15 bg-charcoal px-4 text-sm text-cream placeholder:text-cream/40 outline-none transition focus:border-bronze"
            />
          </label>
          <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
            <label htmlFor="course-signin-company">
              Company
              <input
                id="course-signin-company"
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
            className="h-11 rounded-full bg-bronze px-5 text-sm font-semibold text-charcoal transition hover:bg-bronze-2 disabled:opacity-70"
          >
            {pending ? "Sending..." : "Email me a sign-in link"}
          </button>
          {error ? <p className="text-sm text-bronze-2">{error}</p> : null}
        </form>
      )}

      <Link
        to="/"
        className="mt-4 inline-flex text-sm text-cream/65 underline decoration-bronze/50 underline-offset-4 hover:text-cream"
      >
        Return to the start page
      </Link>
    </div>
  );
}
