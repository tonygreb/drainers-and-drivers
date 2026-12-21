import EnrollForm from "../components/EnrollForm";
import FaqAccordion from "../components/FaqAccordion";
import Layout from "../components/Layout";
import { FAQ_ITEMS } from "../lib/faq";
import { COURSE_DAYS, LINKS } from "../../shared/course";

const outcomes = [
  {
    title: "10 focused video lessons",
    body: "Two short lessons each day, including the evening messages that help the work settle.",
  },
  {
    title: "Daily evening reflections",
    body: "A quiet close to each day so you can notice what changed and what still needs attention.",
  },
  {
    title: "2026 workbook PDF",
    body: "A printable workbook for all 5 days, ready to download and keep beside you.",
  },
  {
    title: "1-day-at-a-time pacing",
    body: "One day unlocks at a time, so the practice stays simple and you can actually finish it.",
  },
];

export default function LandingPage() {
  return (
    <Layout dark>
      <section className="on-dark bg-charcoal">
        <div className="mx-auto grid max-w-5xl gap-10 px-5 py-16 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:py-24">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-bronze-2">
              Free 5-day Master Class
            </p>
            <h1 className="mt-4 font-serif text-5xl leading-[1.05] text-cream sm:text-6xl">
              Spot what drains you. Double down on what drives you.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-cream/75">
              Five focused days to spot what drains your energy, double down on what drives your
              fulfillment, and reset your daily momentum.
            </p>
          </div>
          <div id="enroll" className="w-full lg:justify-self-end">
            <EnrollForm idPrefix="hero" />
          </div>
        </div>
      </section>

      <section className="bg-cream text-ink">
        <div className="mx-auto grid max-w-5xl gap-8 px-5 py-16 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-bronze">
              Why Drainers and Drivers?
            </p>
            <h2 className="mt-3 font-serif text-4xl">Most days leak energy before you notice it.</h2>
          </div>
          <div className="space-y-4 text-lg text-muted">
            <p>
              Some parts of a day quietly drain you: the meeting that never ends, the habit that
              steals the morning, the work that looks busy and leaves you empty. Other parts drive
              you: the conversation that matters, the craft you care about, the hour that actually
              moves your life forward.
            </p>
            <p>
              The trouble is that drainers and drivers often hide in plain sight. This Master Class
              helps you name both, cut the friction, and put more of your attention on what fulfills
              you.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-cream-2 text-ink">
        <div className="mx-auto max-w-5xl px-5 py-16">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-bronze">
            What you will get over 5 days
          </p>
          <h2 className="mt-3 max-w-2xl font-serif text-4xl">A complete practice, not a pile of content.</h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {outcomes.map((item) => (
              <article key={item.title} className="rounded-3xl border hairline bg-cream px-5 py-6">
                <h3 className="font-serif text-3xl">{item.title}</h3>
                <p className="mt-3 text-muted">{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-cream text-ink">
        <div className="mx-auto max-w-5xl px-5 py-16">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-bronze">
            The five days
          </p>
          <h2 className="mt-3 font-serif text-4xl">A simple path, one day at a time.</h2>
          <div className="mt-10 grid gap-4">
            {COURSE_DAYS.map((day) => (
              <article
                key={day.day}
                className="rounded-3xl border hairline bg-cream-2 px-5 py-5 sm:flex sm:items-start sm:justify-between sm:gap-8"
              >
                <div>
                  <p className="text-sm text-bronze">Day {day.day}</p>
                  <h3 className="mt-1 font-serif text-3xl">{day.theme}</h3>
                  <p className="mt-2 max-w-2xl text-muted">{day.summary}</p>
                </div>
                <ul className="mt-4 space-y-1 text-sm text-ink/80 sm:mt-1 sm:min-w-56">
                  {day.lessons.map((lesson) => (
                    <li key={lesson.id}>{lesson.title}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-cream-2 text-ink">
        <div className="mx-auto grid max-w-5xl gap-8 px-5 py-16 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-bronze">
              Who this is for
            </p>
            <h2 className="mt-3 font-serif text-4xl">Built for people who want their days back.</h2>
          </div>
          <div className="space-y-4 text-lg text-muted">
            <p>
              This Master Class is for entrepreneurs, leaders, builders, and anyone ready to cut
              friction and build real daily momentum.
            </p>
            <p>
              If you are tired of ending the day busy and still unfinished, this is a practical way
              to see what is costing you and what is worth protecting.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-cream text-ink">
        <div className="mx-auto grid max-w-5xl gap-8 px-5 py-16 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-bronze">
              Meet Tony Grebmeier
            </p>
            <h2 className="mt-3 font-serif text-4xl">A practical guide for the next five days.</h2>
          </div>
          <div className="space-y-4 text-lg text-muted">
            <p>
              Tony Grebmeier is an entrepreneur, speaker, and coach. He is co-founder and former CEO
              of ShipOffers, which has earned 11x Inc. 5000 recognition. He created the BeFulfilled
              Journal, with over 35,000 journals worldwide, founded SteelWithin, and hosts The Real
              Stories Behind Success podcast, with over 500 guests interviewed and 100+ guest
              appearances.
            </p>
            <p>
              He lives with his wife Amber on their Colorado farm. This Master Class is the same
              simple practice he has used for years: name the drainers, protect the drivers, and
              give your attention back to what matters.
            </p>
            <p>
              <a href={LINKS.tony} className="text-ink underline decoration-bronze underline-offset-4">
                Learn more at tonygrebmeier.com
              </a>
            </p>
          </div>
        </div>
      </section>

      <section className="bg-cream-2 text-ink">
        <div className="mx-auto max-w-5xl px-5 py-16">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-bronze">
            Frequently asked questions
          </p>
          <h2 className="mt-3 font-serif text-4xl">Straight answers before you start.</h2>
          <div className="mt-8">
            <FaqAccordion items={FAQ_ITEMS} />
          </div>
        </div>
      </section>

      <section className="on-dark bg-charcoal text-cream">
        <div className="mx-auto grid max-w-5xl gap-10 px-5 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-bronze-2">
              Start today
            </p>
            <h2 className="mt-3 font-serif text-4xl sm:text-5xl">Day 1 is ready when you are.</h2>
            <p className="mt-4 max-w-xl text-lg text-cream/75">
              Enter your first name and email. Confirm the message we send, then Day 1 opens and the
              daily lessons follow in your inbox.
            </p>
          </div>
          <div className="w-full lg:justify-self-end">
            <EnrollForm idPrefix="footer-cta" />
          </div>
        </div>
      </section>
    </Layout>
  );
}
