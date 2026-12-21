import LegalPage from "../components/LegalPage";
import { CONTACT_EMAIL } from "../../shared/course";

export default function AccessibilityPage() {
  return (
    <LegalPage eyebrow="Accessibility" title="Accessibility Statement">
      <p>
        TAEO, LLC is committed to making the Drainers and Drivers Master Class usable for everyone,
        including people with disabilities. We design and maintain drainersanddrivers.com to conform
        with the Web Content Accessibility Guidelines (WCAG) 2.1 Level AA standards.
      </p>
      <ul className="list-disc space-y-2 pl-6">
        <li>Semantic page structure, a clear heading hierarchy, and a skip-to-content link.</li>
        <li>Full keyboard access to navigation, forms, and FAQ accordions, with visible focus indicators.</li>
        <li>High color contrast for body text, descriptive image alternative text, and support for your device's reduced-motion setting.</li>
      </ul>
      <h2 className="font-serif text-3xl text-ink">Accessibility options</h2>
      <p>
        Use the accessibility button on the right edge of every page to change the text size, turn on
        high contrast or a readable font, highlight links, or reduce motion. Your choices are saved in
        your browser and apply across the site.
      </p>
      <h2 className="font-serif text-3xl text-ink">Feedback</h2>
      <p>
        If you encounter any accessibility barrier or need course content in an alternative format,
        please email{" "}
        <a
          className="text-ink underline decoration-bronze underline-offset-4"
          href={"mailto:" + CONTACT_EMAIL}
        >
          {CONTACT_EMAIL}
        </a>
        , and we will respond promptly.
      </p>
    </LegalPage>
  );
}
