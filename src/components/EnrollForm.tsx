import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { enroll } from "../lib/api";
import { saveWelcomeOffer } from "../pages/WelcomePage";
import { readUtmParams } from "../lib/utm";
import { detectTimeZone } from "../lib/timezones";
import TimeZoneSelect from "./TimeZoneSelect";

function timezoneWasDetected() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return Boolean(tz);
  } catch {
    return false;
  }
}

type EnrollFormProps = {
  idPrefix?: string;
  submitLabel?: string;
};

export default function EnrollForm({ idPrefix = "enroll", submitLabel = "Start Day 1 Free" }: EnrollFormProps) {
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [timezone, setTimezone] = useState(() => detectTimeZone());
  const [showTimezone, setShowTimezone] = useState(() => !timezoneWasDetected());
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
    <form onSubmit={onSubmit} className="v3-enroll-form relative w-full p-0">
      <div className="v3-enroll-row">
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
          />
        </div>
        <button type="submit" disabled={pending}>
          {pending ? "Sending..." : submitLabel}
        </button>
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

      <input type="hidden" name="timezone" value={timezone} />

      {showTimezone ? (
        <TimeZoneSelect
          id={idPrefix + "-timezone"}
          value={timezone}
          onChange={setTimezone}
          disabled={pending}
        />
      ) : (
        <button type="button" className="v3-tz-link" onClick={() => setShowTimezone(true)}>
          Change time zone
        </button>
      )}

      <p className="v3-enroll-note">
        By enrolling, you confirm you are 13 or older and agree to our{" "}
        <Link to="/privacy#california">Privacy Policy</Link> and <Link to="/terms">Terms</Link>.
        Free 5-day class with the companion workbook included. Opt out in one click.
      </p>
      {error ? <p className="v3-enroll-error">{error}</p> : null}
    </form>
  );
}
