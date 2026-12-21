import EnrollForm from "../components/EnrollForm";
import FaqAccordion from "../components/FaqAccordion";
import Layout from "../components/Layout";
import { FAQ_ITEMS } from "../lib/faq";

const lessons = [
  {
    number: "01",
    day: "Day 1",
    title: "Commitment",
    duration: "1:46 + Evening Note",
    summary: "Audit your day in real time and spot hidden energy leaks.",
    image: "/images/day-1.webp",
    alt: "Tony Grebmeier teaching Day 1: Commitment",
  },
  {
    number: "02",
    day: "Day 2",
    title: "Vulnerability and Belief",
    duration: "2:59 + Evening Note",
    summary: "Drop the stories keeping you stuck in draining obligations.",
    image: "/images/day-2.webp",
    alt: "Tony Grebmeier teaching Day 2: Belief",
  },
  {
    number: "03",
    day: "Day 3",
    title: "Patterns",
    duration: "4:07 + Evening Note",
    summary: "See what repeats every week and where you put yourself last.",
    image: "/images/day-3.webp",
    alt: "Tony Grebmeier teaching Day 3: Patterns",
  },
  {
    number: "04",
    day: "Day 4",
    title: "Review",
    duration: "1:26 + Evening Note",
    summary: "Turn four days of honest notes into one clear target.",
    image: "/images/day-4.webp",
    alt: "Tony Grebmeier teaching Day 4: Review",
  },
  {
    number: "05",
    day: "Day 5",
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
      {/* GOLD EDITORIAL HERO — NO PORTRAIT */}
      <section className="dd-hero relative overflow-hidden border-b border-white/10 bg-charcoal">
        <div className="dd-hero-art pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="dd-hero-glow pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="dd-hero-beam pointer-events-none absolute inset-x-0 top-0 h-px" aria-hidden="true" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-6 px-5 pb-10 pt-6 sm:pt-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-6 lg:pb-16 lg:pt-14">
          <div className="relative z-10 text-center lg:text-left">
            <p className="inline-flex items-center gap-2 rounded-full border border-bronze/40 bg-bronze/10 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-bronze-2">
              <span className="h-1.5 w-1.5 rounded-full bg-bronze-2 shadow-[0_0_10px_#ddb356]" aria-hidden="true" />
              Drainers &amp; Drivers
            </p>
            <h1 className="mt-4 font-serif text-[2.85rem] leading-[0.98] tracking-tight text-cream sm:text-6xl lg:text-[4.6rem]">
              See what drains you and choose what{" "}
              <span className="dd-hero-accent italic">drives you</span>
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-[1.02rem] leading-relaxed text-cream/84 sm:text-lg lg:mx-0">
              Five focused days help you name the habits and distractions that quietly drain your energy, then build the drivers that bring you back to what matters.
            </p>

            <div className="mt-5 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
              <a
                href="#enroll"
                className="dd-hero-cta inline-flex h-12 w-full items-center justify-center rounded-full bg-bronze px-8 text-sm font-semibold tracking-[0.06em] text-charcoal sm:w-auto"
              >
                Start Class Free
              </a>
              <a
                href="#lessons"
                className="inline-flex h-12 w-full items-center justify-center rounded-full border border-bronze/40 bg-white/[0.02] px-7 text-sm font-medium text-cream/92 transition hover:border-bronze hover:bg-bronze/10 sm:w-auto"
              >
                Browse Lesson Plan
              </a>
            </div>

            <ul className="mt-4 flex flex-wrap items-center justify-center gap-2 lg:mt-6 lg:justify-start">
              {["5 Days", "10 Video Lessons", "Printable Workbook", "1 Day at a Time"].map((stat) => (
                <li
                  key={stat}
                  className="rounded-full border border-bronze/30 bg-charcoal-2/70 px-3 py-1 text-[11px] font-medium tracking-[0.04em] text-cream/85"
                >
                  {stat}
                </li>
              ))}
            </ul>
          </div>

          <div className="dd-stage relative mx-auto w-full max-w-[440px] pr-7 sm:pr-0 lg:max-w-none" aria-label="Drainers and Drivers showcase">
            <div className="dd-stage-halo pointer-events-none absolute left-1/2 top-[46%] h-[90%] w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full" aria-hidden="true" />

            <div className="relative grid grid-cols-[132px_1fr] items-center gap-3 sm:hidden">
              <div className="relative flex h-[196px] items-end justify-center">
                <div className="dd-book-back pointer-events-none absolute bottom-1 h-[168px] w-[112px] rounded-[8px]" aria-hidden="true" />
                <img
                  src="/images/workbook-cover.webp"
                  alt="Drainers and Drivers 13-page workbook cover"
                  width={720}
                  height={931}
                  className="dd-book relative z-10 h-[184px] w-auto rounded-[6px]"
                />
              </div>
              <div>
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-bronze-2">
                  Five Days, One Clear Shift
                </p>
                <div className="grid grid-cols-1 gap-1.5">
                  {[
                    ["1", "Commitment"],
                    ["2", "Vulnerability and Belief"],
                    ["3", "Patterns"],
                    ["4", "Review"],
                    ["5", "Awareness"],
                  ].map(([day, label]) => (
                    <a
                      key={day}
                      href="#lessons"
                      className="dd-day flex items-center gap-2 rounded-xl border border-bronze/30 bg-[#14110c]/82 px-2.5 py-1.5 backdrop-blur-md"
                    >
                      <span className="font-serif text-lg leading-none text-bronze-2">{day}</span>
                      <span className="text-[11px] font-medium leading-tight text-cream/88">{label}</span>
                    </a>
                  ))}
                </div>
              </div>
            </div>

            <div className="relative hidden sm:block">
              <div className="dd-stage-ring pointer-events-none absolute left-1/2 top-[46%] h-[86%] w-[62%] -translate-x-1/2 -translate-y-1/2 rounded-full" aria-hidden="true" />
              <div className="relative mx-auto flex h-[430px] w-full items-end justify-center lg:h-[520px]">
                <div className="dd-book-back pointer-events-none absolute bottom-8 h-[320px] w-[216px] rounded-[10px] lg:h-[390px] lg:w-[262px]" aria-hidden="true" />
                <img
                  src="/images/workbook-cover.webp"
                  alt="Drainers and Drivers 13-page workbook cover"
                  width={720}
                  height={931}
                  className="dd-book relative z-10 h-[340px] w-auto rounded-[8px] lg:h-[414px]"
                />

                <div className="dd-float-card dd-float-a absolute left-0 top-8 z-20 w-[156px] rounded-2xl border border-bronze/35 bg-[#14110c]/90 p-3 text-left shadow-2xl backdrop-blur-md lg:left-2 lg:top-10 lg:w-[168px]">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-bronze-2">Included free</p>
                  <p className="mt-1 font-serif text-lg leading-tight text-cream">13-Page Class Workbook</p>
                </div>

                <div className="dd-float-card dd-float-b absolute right-0 top-20 z-20 w-[150px] rounded-2xl border border-bronze/35 bg-[#14110c]/90 p-3 text-left shadow-2xl backdrop-blur-md lg:right-1 lg:w-[164px]">
                  <p className="font-serif text-3xl leading-none text-cream">10</p>
                  <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.14em] text-cream/80">Video lessons across 5 days</p>
                </div>

                <div className="dd-float-card dd-float-c absolute bottom-16 left-0 z-20 w-[156px] rounded-2xl border border-bronze/35 bg-[#14110c]/90 p-3 text-left shadow-2xl backdrop-blur-md lg:left-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-bronze-2">One day at a time</p>
                  <p className="mt-1 text-sm font-medium leading-snug text-cream">About 3 minutes of video each day</p>
                </div>
              </div>

              <div className="relative z-20 -mt-2 grid grid-cols-5 gap-2">
                {[
                  ["1", "Commitment"],
                  ["2", "Belief"],
                  ["3", "Patterns"],
                  ["4", "Review"],
                  ["5", "Awareness"],
                ].map(([day, label]) => (
                  <a
                    key={day}
                    href="#lessons"
                    className="dd-day flex flex-col items-center rounded-xl border border-bronze/30 bg-[#14110c]/82 px-1 py-2 text-center backdrop-blur-md"
                  >
                    <span className="font-serif text-2xl leading-none text-bronze-2">{day}</span>
                    <span className="mt-1 text-[10px] font-medium leading-tight text-cream/80">Day {day} · {label}</span>
                  </a>
                ))}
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
                  Unlock Day 1 in 60 seconds.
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
      <section id="workbook" className="border-b border-white/10 bg-charcoal-2 py-16 sm:py-20">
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
                    Finish Day 5 with one concrete commitment moving forward.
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
              src="/images/tony-instructor-casual.webp"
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
              Day 1 is ready when you are.
            </h2>
            <p className="mt-3 text-base text-cream/70">
              Enter your first name and email, then confirm the link we send to unlock Day 1 and download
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
