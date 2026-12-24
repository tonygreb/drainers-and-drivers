import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import LegalPage from "../components/LegalPage";
import { CONTACT_EMAIL } from "../../shared/course";

export default function PrivacyPage() {
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) return;
    const target = document.getElementById(location.hash.slice(1));
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [location.hash]);

  return (
    <LegalPage eyebrow="Privacy" title="Privacy Policy">
      <p>
        This Privacy Policy explains how TAEO, LLC collects and uses information for the Drainers
        and Drivers Master Class at drainersanddrivers.com.
      </p>
      <p>
        California residents can jump to{" "}
        <a className="text-ink underline decoration-bronze underline-offset-4" href="#california">
          Your California Privacy Rights (CCPA / CPRA)
        </a>
        .
      </p>
      <h2 className="font-serif text-3xl text-ink">What we collect</h2>
      <p>
        When you enroll, we collect your first name and email address. We may also collect optional
        UTM parameters from the page you arrived on, your IP address, the time you confirm your
        email, the IP address used to confirm, and your course progress, including which lessons you
        mark complete.
      </p>
      <h2 className="font-serif text-3xl text-ink">How we use it</h2>
      <p>
        We use this information to confirm your email, deliver the 5-day course, send the daily
        lesson emails, keep your signed-in course session working, and, if you opt in, send
        occasional updates from Tony Grebmeier.
      </p>
      <h2 className="font-serif text-3xl text-ink">Infrastructure</h2>
      <p>
        Course records are stored with Supabase. Course emails are sent with Resend. These providers
        process data only as needed to run the course.
      </p>
      <h2 className="font-serif text-3xl text-ink">Cookies and browser storage</h2>
      <p>
        This site does not set tracking or advertising cookies. It does not load third-party
        analytics or advertising pixels.
      </p>
      <p>
        We use your browser's local storage, under the key dd-a11y-settings, to remember the
        accessibility preferences you choose, such as text size, contrast, and reduced motion. Those
        preferences stay on your device.
      </p>
      <p>
        After you sign in to the course, we set a strictly necessary session cookie so the course
        can stay open for you. That cookie is used only to keep your signed-in session working. We
        also keep a local copy of the lessons you mark complete, so your progress can still appear
        if a save does not reach our servers.
      </p>
      <p>
        You can clear cookies and local storage in your browser settings. Clearing the session
        cookie will sign you out of the course.
      </p>
      <h2 className="font-serif text-3xl text-ink">We do not sell personal data</h2>
      <p>
        TAEO, LLC does not sell your personal data. We do not share it for unrelated advertising.
      </p>
      <h2 className="font-serif text-3xl text-ink">Opt out and suppression</h2>
      <p>
        You can opt out in one click from any course email, from your mail client, or on the How to
        Opt Out page. Once you opt out, that address is added to the unsubscribe list and is not
        sent further course emails. Addresses that bounce or report spam are suppressed so they are
        not mailed again.
      </p>

      <section id="california" className="scroll-mt-24 space-y-5 border-t hairline pt-8">
        <h2 className="font-serif text-4xl text-ink">Your California Privacy Rights (CCPA / CPRA)</h2>
        <h3 className="font-serif text-3xl text-ink">California Notice at Collection</h3>
        <p>
          TAEO, LLC collects these categories of personal information: first name, email address, IP
          address, email confirmation time, UTM referral parameters, and course completion progress.
          We collect this information to confirm your email, deliver the 5-day course, and send
          optional updates from Tony Grebmeier. We keep
          it for as long as needed to run the course and honor opt-out and suppression records. You
          may request deletion of your personal information, and we will delete it upon a verified
          request, except where we must keep a suppression record so we do not email you again.
        </p>
        <h3 className="font-serif text-3xl text-ink">We Do Not Sell or Share Personal Information</h3>
        <p>
          TAEO, LLC does not sell personal information. TAEO, LLC does not share personal
          information for cross-context behavioral advertising.
        </p>
        <h3 className="font-serif text-3xl text-ink">California Consumer Rights</h3>
        <p>If you are a California resident, you have the right to:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>Know and access the personal information we have collected about you.</li>
          <li>Delete personal information we have collected from you, subject to legal exceptions.</li>
          <li>Correct inaccurate personal information.</li>
          <li>Non-discrimination for exercising these privacy rights.</li>
        </ul>
        <p>
          To submit a request, email{" "}
          <a className="text-ink underline decoration-bronze underline-offset-4" href={`mailto:${CONTACT_EMAIL}`}>
            {CONTACT_EMAIL}
          </a>
          . To stop course emails immediately, use{" "}
          <Link to="/opt-out" className="text-ink underline decoration-bronze underline-offset-4">
            How to Opt Out
          </Link>
          .
        </p>
        <h3 className="font-serif text-3xl text-ink">
          California Email and Marketing Disclosures (CAN-SPAM and Cal. Bus. and Prof. Code § 17529)
        </h3>
        <p>
          Course emails are sent by Tony Grebmeier / TAEO, LLC. Subject lines describe the course
          day and are not misleading. Every email includes a clear opt-out notice. You can
          unsubscribe immediately with the one-click link to{" "}
          <Link to="/unsubscribe" className="text-ink underline decoration-bronze underline-offset-4">
            /unsubscribe
          </Link>{" "}
          or with your mail client's RFC 8058 List-Unsubscribe option. Unsubscribed, bounced, and
          complained addresses are permanently suppressed and are not sent further course emails.
        </p>
        <h3 className="font-serif text-3xl text-ink">
          California Shine the Light Notice (Cal. Civ. Code § 1798.83)
        </h3>
        <p>
          TAEO, LLC does not share personal information with third parties for their own direct
          marketing purposes.
        </p>
      </section>

      <h2 className="font-serif text-3xl text-ink">Contact</h2>
      <p>
        Questions about this policy can be sent to{" "}
        <a className="text-ink underline decoration-bronze underline-offset-4" href={`mailto:${CONTACT_EMAIL}`}>
          {CONTACT_EMAIL}
        </a>
        .
      </p>
    </LegalPage>
  );
}
