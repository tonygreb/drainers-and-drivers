import { LINKS } from "../../shared/course";
import EnrollForm from "../components/EnrollForm";
import FaqAccordion from "../components/FaqAccordion";
import Layout from "../components/Layout";
import { FAQ_ITEMS } from "../lib/faq";

const lessons = [
  {
    number: "01",
    day: "Day 1",
    title: "Commitment",
    duration: "1:46 + Evening Note",
    summary: "Audit your day in real time and spot hidden energy leaks.",
    image: "/images/day-1.webp",
    alt: "Tony Grebmeier teaching Day 1: Commitment",
  },
  {
    number: "02",
    day: "Day 2",
    title: "Belief",
    duration: "2:59 + Evening Note",
    summary: "Drop the stories keeping you stuck in draining obligations.",
    image: "/images/day-2.webp",
    alt: "Tony Grebmeier teaching Day 2: Belief",
  },
  {
    number: "03",
    day: "Day 3",
    title: "Patterns",
    duration: "4:07 + Evening Note",
    summary: "See what repeats every week and where you put yourself last.",
    image: "/images/day-3.webp",
    alt: "Tony Grebmeier teaching Day 3: Patterns",
  },
  {
    number: "04",
    day: "Day 4",
    title: "Review",
    duration: "1:26 + Evening Note",
    summary: "Turn four days of honest notes into one clear target.",
    image: "/images/day-4.webp",
    alt: "Tony Grebmeier teaching Day 4: Review",
  },
  {
    number: "05",
    day: "Day 5",
    title: "Awareness",
    duration: "2:57 + Special Message",
    summary: "Build your week around the work and people that drive you.",
    image: "/images/day-5.webp",
    alt: "Tony Grebmeier teaching Day 5: Awareness",
  },
];

export default function LandingPage() {
  return (
    <Layout dark>
      {/* CINEMATIC MASTERCLASS HERO */}
      <section className="relative overflow-hidden border-b border-white/10 bg-charcoal">
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            background:
              "radial-gradient(circle at 72% 35%, rgba(200,155,60,0.14), transparent 52%), radial-gradient(circle at 20% 80%, rgba(200,155,60,0.06), transparent 45%)",
          }}
        />

        <div className="relative mx-auto max-w-6xl px-5 pb-12 pt-3 sm:py-16 lg:py-20">
          <div className="grid items-center gap-6 lg:grid-cols-[1.08fr_0.92fr] lg:gap-10">
            {/* Mobile-first visual: Tony portrait right on first screen */}
            <div className="relative mx-auto w-full max-w-[290px] sm:max-w-[360px] lg:order-2 lg:max-w-[440px]">
              <img
                src="/images/tony-portrait.webp"
                alt="Tony Grebmeier, instructor for Drainers and Drivers"
                width={800}
                height={1000}
                className="portrait-vignette mx-auto aspect-[4/4.2] w-full object-cover object-top sm:aspect-[4/4.8]"
              />
              {/* Floating workbook badge on desktop/tablet */}
              <div className="hidden items-center gap-3 rounded-xl border border-white/12 bg-charcoal-2/90 p-2.5 shadow-2xl backdrop-blur-md sm:absolute sm:bottom-5 sm:left-0 sm:flex">
                <img
                  src="/images/workbook-cover.webp"
                  alt="Drainers and Drivers 13-page workbook cover"
                  width={48}
                  height={62}
                  className="h-14 w-11 rounded border border-white/15 object-cover"
                />
                <div className="pr-2">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-bronze">
                    Included Free
                  </p>
                  <p className="text-xs font-medium text-cream">13-Page Class Workbook</p>
                </div>
              </div>
            </div>

            {/* MasterClass Title Lockup */}
            <div className="relative z-10 -mt-10 text-center sm:mt-0 lg:order-1 lg:text-left">
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-bronze">
                Tony Grebmeier
              </p>
              <h1 className="mt-2 font-serif text-[2.75rem] leading-[0.98] tracking-tight text-cream sm:text-6xl lg:text-[4.5rem]">
                Teaches{" "}
                <span className="italic text-bronze">Drainers &amp; Drivers</span>
              </h1>
              <p className="mx-auto mt-3 max-w-lg text-base text-cream/78 sm:text-lg lg:mx-0">
                Learn to cut what drains your energy and double down on what drives you.
              </p>

              {/* MasterClass Metadata Row: two clean rows on mobile, one row on larger screens */}
              <div className="mt-4 flex flex-col items-center gap-y-1 text-xs font-medium tracking-[0.06em] text-cream/65 sm:flex-row sm:flex-wrap sm:justify-center sm:gap-x-2.5 sm:text-sm lg:justify-start">
                <span className="whitespace-nowrap">
                  5 Video Lessons <span className="px-1 text-bronze">·</span> 13-Page Class Workbook
                </span>
                <span className="hidden text-bronze sm:inline">·</span>
                <span className="whitespace-nowrap">
                  Free <span className="px-1 text-bronze">·</span> 1 Day at a Time
                </span>
              </div>

              {/* Primary CTA Buttons */}
              <div className="mt-5 flex flex-col items-center gap-3 sm:mt-6 sm:flex-row sm:justify-center lg:justify-start">
                <a
                  href="#enroll"
                  className="inline-flex h-12 w-full items-center justify-center rounded-full bg-bronze px-8 text-sm font-semibold tracking-[0.04em] text-charcoal transition hover:bg-bronze-2 sm:w-auto"
                >
                  Start Class Free
                </a>
                <a
                  href="#lessons"
                  className="inline-flex h-12 w-full items-center justify-center rounded-full border border-white/18 px-7 text-sm font-medium text-cream/90 transition hover:border-bronze/60 hover:text-cream sm:w-auto"
                >
                  Browse Lesson Plan
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BROWSE LESSON PLAN — REAL DAY 1-5 VIDEO STILLS */}
      <section id="lessons" className="border-b border-white/10 bg-charcoal py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-bronze">
                Lesson Plan
              </p>
              <h2 className="mt-2 font-serif text-4xl text-cream sm:text-5xl">
                Five short lessons for one real shift
              </h2>
            </div>
            <p className="text-sm text-cream/60">
              10 videos total · Watch in 3 minutes a day
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {lessons.map((lesson) => (
              <a
                key={lesson.number}
                href="#enroll"
                className="group overflow-hidden rounded-2xl border border-white/10 bg-charcoal-2 transition hover:border-bronze/45"
              >
                <div className="relative aspect-video overflow-hidden bg-black">
                  <img
                    src={lesson.image}
                    alt={lesson.alt}
                    width={880}
                    height={495}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                  <span className="absolute left-3.5 top-3 rounded-full border border-white/15 bg-black/65 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-bronze backdrop-blur-sm">
                    {lesson.day}
                  </span>
                  <span className="absolute bottom-3 right-3 rounded bg-black/75 px-2 py-0.5 text-[11px] font-medium text-cream/85 backdrop-blur-sm">
                    {lesson.duration}
                  </span>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-black/55 text-cream backdrop-blur-sm transition group-hover:scale-105 group-hover:border-bronze group-hover:bg-bronze group-hover:text-charcoal">
                      <svg
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        className="ml-0.5 h-4 w-4"
                        aria-hidden="true"
                      >
                        <path d="M8 5.14v14l11-7-11-7z" />
                      </svg>
                    </span>
                  </div>
                </div>
                <div className="p-5">
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-serif text-2xl text-bronze">{lesson.number}</span>
                    <h3 className="font-serif text-2xl text-cream">{lesson.title}</h3>
                  </div>
                  <p className="mt-1.5 text-sm text-cream/68">{lesson.summary}</p>
                </div>
              </a>
            ))}

            {/* 6th Card: Direct CTA into the Class */}
            <a
              href="#enroll"
              className="flex flex-col justify-between rounded-2xl border border-bronze/30 bg-gradient-to-br from-charcoal-2 to-charcoal p-6 transition hover:border-bronze/70"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-bronze">
                  Free Access
                </p>
                <h3 className="mt-3 font-serif text-3xl text-cream">
                  Unlock Day 1 in 60 seconds.
                </h3>
                <p className="mt-2 text-sm text-cream/68">
                  One lesson unlocks each day so you actually apply it.
                </p>
              </div>
              <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-bronze">
                Start Class Free <span aria-hidden="true">→</span>
              </span>
            </a>
          </div>
        </div>
      </section>

      {/* INCLUDED CLASS GUIDE — REAL WORKBOOK SPREADS */}
      <section className="border-b border-white/10 bg-charcoal-2 py-16 sm:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 lg:grid-cols-[1.05fr_0.95fr]">
          {/* Tangible Spread Gallery */}
          <div className="grid grid-cols-3 items-end gap-3 sm:gap-4">
            <img
              src="/images/workbook-cover.webp"
              alt="Drainers and Drivers 2026 Edition workbook cover"
              width={720}
              height={931}
              loading="lazy"
              className="w-full rounded-lg border border-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.6)]"
            />
            <img
              src="/images/workbook-welcome.webp"
              alt="Drainers and Drivers workbook welcome and benefits page"
              width={720}
              height={931}
              loading="lazy"
              className="w-full rounded-lg border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.55)]"
            />
            <img
              src="/images/workbook-day1.webp"
              alt="Drainers and Drivers printable Day 1 worksheet"
              width={720}
              height={931}
              loading="lazy"
              className="w-full rounded-lg border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.55)]"
            />
          </div>

          {/* Crisp 3-Bullet Callouts */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-bronze">
              Included Class Guide
            </p>
            <h2 className="mt-2 font-serif text-4xl text-cream sm:text-5xl">
              The 13-Page Printable Workbook
            </h2>
            <p className="mt-3 text-base text-cream/70">
              Print it once and use it all week to turn vague frustration into clear action.
            </p>

            <div className="mt-6 grid gap-3">
              <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-charcoal/70 px-4 py-3.5">
                <span className="font-serif text-xl text-bronze">01</span>
                <div>
                  <p className="text-sm font-semibold text-cream">Daily Pen-on-Paper Audits</p>
                  <p className="text-xs text-cream/60">
                    Clean white Drainers &amp; Drivers sheets built for real handwriting.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-charcoal/70 px-4 py-3.5">
                <span className="font-serif text-xl text-bronze">02</span>
                <div>
                  <p className="text-sm font-semibold text-cream">Focused Action Prompts</p>
                  <p className="text-xs text-cream/60">
                    One takeaway per day so you see patterns fast.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-charcoal/70 px-4 py-3.5">
                <span className="font-serif text-xl text-bronze">03</span>
                <div>
                  <p className="text-sm font-semibold text-cream">5-Day Review Sheet</p>
                  <p className="text-xs text-cream/60">
                    Finish Day 5 with one concrete commitment moving forward.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MEET YOUR INSTRUCTOR */}
      <section className="border-b border-white/10 bg-charcoal py-16 sm:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="mx-auto w-full max-w-[340px]">
            <img
              src="/images/tony-portrait.webp"
              alt="Tony Grebmeier portrait"
              width={800}
              height={1000}
              loading="lazy"
              className="portrait-vignette aspect-[4/4.6] w-full object-cover object-top"
            />
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-bronze">
              Meet Your Instructor
            </p>
            <h2 className="mt-2 font-serif text-4xl text-cream sm:text-5xl">Tony Grebmeier</h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-cream/75">
              Tony is an entrepreneur, speaker, and coach who started his career behind a Northern California
              radio microphone before co-founding ShipOffers and building companies for over two
              decades. Today he helps leaders cut the noise and build lives that actually fulfill
              them from his farm in Colorado.
            </p>

            {/* Verified 2026 Stats */}
            <div className="mt-8 grid grid-cols-3 gap-4 border-y border-white/10 py-5">
              <div>
                <p className="font-serif text-3xl text-cream sm:text-4xl">
                  35,000<span className="text-bronze">+</span>
                </p>
                <p className="mt-1 text-xs text-cream/60">BeFulfilled Journals Worldwide</p>
              </div>
              <div>
                <p className="font-serif text-3xl text-cream sm:text-4xl">
                  500<span className="text-bronze">+</span>
                </p>
                <p className="mt-1 text-xs text-cream/60">Podcast Guests Interviewed</p>
              </div>
              <div>
                <p className="font-serif text-3xl text-cream sm:text-4xl">
                  100<span className="text-bronze">+</span>
                </p>
                <p className="mt-1 text-xs text-cream/60">Podcast Guest Appearances</p>
              </div>
            </div>

            <p className="mt-5 text-sm">
              <a
                href={LINKS.tony}
                className="font-medium text-bronze underline decoration-bronze/40 underline-offset-4 hover:text-bronze-2"
              >
                tonygrebmeier.com →
              </a>
            </p>
          </div>
        </div>
      </section>

      {/* FINAL ENROLLMENT BAND */}
      <section id="enroll" className="border-b border-white/10 bg-charcoal-2 py-16 sm:py-20">
        <div className="mx-auto grid max-w-5xl items-center gap-8 px-5 lg:grid-cols-[0.95fr_1.05fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-bronze">
              Enroll Free
            </p>
            <h2 className="mt-2 font-serif text-4xl text-cream sm:text-5xl">
              Day 1 is ready when you are.
            </h2>
            <p className="mt-3 text-base text-cream/70">
              Enter your first name and email, then confirm the link we send to unlock Day 1 and download
              your workbook.
            </p>
          </div>
          <EnrollForm idPrefix="enroll" />
        </div>
      </section>

      {/* COMPACT FAQ */}
      <section className="border-t border-white/10 bg-charcoal py-14 text-cream sm:py-16">
        <div className="mx-auto max-w-4xl px-5">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-bronze">FAQ</p>
          <h2 className="mt-2 font-serif text-3xl text-cream sm:text-4xl">Quick answers before you start.</h2>
          <div className="mt-7">
            <FaqAccordion items={FAQ_ITEMS} dark />
          </div>
        </div>
      </section>
    </Layout>
  );
}
