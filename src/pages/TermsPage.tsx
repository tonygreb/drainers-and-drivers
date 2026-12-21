import LegalPage from "../components/LegalPage";
import { CONTACT_EMAIL, EDUCATIONAL_DISCLAIMER } from "../../shared/course";

export default function TermsPage() {
  return (
    <LegalPage eyebrow="Terms" title="Terms of Use & Educational Disclaimer">
      <p>
        These terms apply to the Drainers and Drivers Master Class, workbook, and related pages
        provided by TAEO, LLC.
      </p>
      <h2 className="font-serif text-3xl text-ink">Educational disclaimer</h2>
      <p>{EDUCATIONAL_DISCLAIMER}</p>
      <p>
        The course is a personal development practice. It is not a substitute for professional care,
        counsel, or advice.
      </p>
      <h2 className="font-serif text-3xl text-ink">Intellectual property</h2>
      <p>
        The course videos, workbook, site copy, and related materials are owned by TAEO, LLC. You
        may use them for your own personal learning. You may not copy, resell, republish, or
        redistribute the course materials without written permission from TAEO, LLC.
      </p>
      <h2 className="font-serif text-3xl text-ink">Acceptable use</h2>
      <p>
        Use the course and site lawfully. Do not attempt to disrupt the service, scrape personal
        course links, or use another person's enrollment without permission.
      </p>
      <h2 className="font-serif text-3xl text-ink">No guarantee of personal results</h2>
      <p>
        Results vary. Completing the Master Class does not guarantee any particular personal,
        professional, financial, or health outcome.
      </p>
      <h2 className="font-serif text-3xl text-ink">AI Transparency Disclosure</h2>
      <p>
        The Drainers and Drivers course videos and teachings are Tony Grebmeier's original work.
        Portions of the website interface, layout, formatting, and technical tooling were built with
        AI assistance under human review by TAEO, LLC.
      </p>
      <h2 className="font-serif text-3xl text-ink">Contact</h2>
      <p>
        Questions about these terms can be sent to{" "}
        <a className="text-ink underline decoration-bronze underline-offset-4" href={`mailto:${CONTACT_EMAIL}`}>
          {CONTACT_EMAIL}
        </a>
        .
      </p>
    </LegalPage>
  );
}
