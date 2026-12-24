import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import EnrollForm from "../components/EnrollForm";
import FaqAccordion from "../components/FaqAccordion";
import Layout from "../components/Layout";
import LessonVideo from "../components/LessonVideo";
import VideoCarousel, { type CarouselItem } from "../components/VideoCarousel";
import { fetchCourse, type CourseState } from "../lib/api";
import { FAQ_ITEMS } from "../lib/faq";
import { VIDEO_CATALOG } from "../lib/videoCatalog";

const HIGHLIGHTS = [
  { label: "5 focused days", detail: "One morning lesson and one evening message each day." },
  { label: "2 to 4 minutes", detail: "Short videos you can watch with your morning coffee." },
  {
    label: "Go at your pace",
    detail: "Watch on desktop or mobile and revisit any day whenever you want.",
  },
  {
    label: "100% free",
    detail: "All five days, evening notes, and the 2026 companion workbook included.",
  },
];

const FEATURES = [
  {
    number: "01",
    title: "Five short morning lessons",
    text: "Each video runs 2 to 4 minutes, giving you one clear idea from Tony to carry into your day.",
  },
  {
    number: "02",
    title: "Evening check-in messages",
    text: "A short note arrives each evening to help you pause, notice what pulled your energy, and reset before tomorrow.",
  },
  {
    number: "03",
    title: "The 2026 companion workbook",
    text: "Download the PDF workbook so you can put your drainers and drivers on paper instead of trying to keep them in your head.",
  },
  {
    number: "04",
    title: "The Drainers vs. Drivers framework",
    text: "A simple way to sort your daily habits and commitments into what drains you and what fuels you.",
  },
  {
    number: "05",
    title: "Saved progress on any device",
    text: "Mark each lesson complete as you go. Your progress stays synced across your phone and computer.",
  },
  {
    number: "06",
    title: "Zero cost, zero catch",
    text: "Every video, evening message, and workbook page is free once you confirm your email.",
  },
];

const OUTCOMES = [
  {
    title: "Catch the hidden energy leaks",
    text: "Spot the everyday routines, commitments, and distractions that leave you fried by 3:00 PM.",
  },
  {
    title: "Put words to what fuels you",
    text: "Get honest about the habits and work that actually leave you energized, then make room for more of them.",
  },
  {
    title: "Say no with less guilt",
    text: "When you can see a drainer on paper, it gets a lot easier to stop giving it your best hours.",
  },
  {
    title: "Leave with a simple filter",
    text: "Walk away with a practical test you can use all year whenever a new habit or obligation asks for your time.",
  },
];

export default function LandingPage() {
  // If the visitor already has a course session, the carousel can play open lessons right here.
  const [course, setCourse] = useState<CourseState | null>(null);
  const [watchingId, setWatchingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchCourse()
      .then((state) => {
        if (!cancelled) setCourse(state);
      })
      .catch(() => {
        if (!cancelled) setCourse(null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const scrollToEnroll = useCallback(() => {
    const target = document.getElementById("enroll");
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    window.setTimeout(() => {
      document.getElementById("enroll-email")?.focus({ preventScroll: true });
    }, 650);
  }, []);

  const items: CarouselItem[] = VIDEO_CATALOG.map((entry) => {
    const unlocked = course ? entry.day <= course.unlockedDay : false;
    return {
      id: entry.id,
      day: entry.day,
      label: entry.label,
      title: entry.title,
      duration: entry.duration,
      locked: !unlocked,
      completed: course ? course.completedLessons.includes(entry.id) : false,
    };
  });

  function onSelect(item: CarouselItem) {
    if (item.locked) {
      if (course) return;
      scrollToEnroll();
      return;
    }
    setWatchingId(item.id);
    window.setTimeout(() => {
      document.getElementById("watch")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 30);
  }

  const watching = watchingId ? VIDEO_CATALOG.find((entry) => entry.id === watchingId) : undefined;

  return (
    <Layout>
      {/* HERO: MasterClass split layout with the original course compass graphic */}
      <section className="dd-hero relative overflow-hidden border-b border-line">
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 pb-12 pt-12 sm:pb-16 sm:pt-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:pb-20 lg:pt-20">
          <div className="relative z-10 max-w-2xl text-center lg:text-left">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-blue">
              FREE 5-DAY MASTER CLASS
            </p>
            <h1 className="mt-4 font-serif text-[2.85rem] leading-[0.98] tracking-tight text-ink sm:text-6xl lg:text-[4.4rem]">
              Spot what drains you. Choose what{" "}
              <span className="dd-hero-accent italic">drives you.</span>
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-[1.02rem] leading-relaxed text-muted sm:text-lg lg:mx-0">
              Most busy weeks don't wipe you out because you did too much. They wipe you out because too many small habits are quietly pulling your energy in the wrong direction. Spend five short days with Tony Grebmeier to name what's draining you and build a daily rhythm that actually gives you energy back.
            </p>

            <div className="mt-8 flex flex-col items-center lg:items-start">
              {course ? (
                <Link
                  to="/course"
                  className="dd-hero-cta inline-flex h-12 w-full items-center justify-center rounded-full bg-blue px-8 text-sm font-semibold tracking-[0.06em] text-white sm:w-auto"
                >
                  Continue Your Class
                </Link>
              ) : (
                <a
                  href="#enroll"
                  className="dd-hero-cta inline-flex h-12 w-full items-center justify-center rounded-full bg-blue px-8 text-sm font-semibold tracking-[0.06em] text-white sm:w-auto"
                >
                  Start Free Today
                </a>
              )}
              <p className="mt-3 text-sm text-muted">
                100% free. Confirm your email and Day 1 opens right away.
              </p>
            </div>
          </div>

          <div className="mx-auto w-full max-w-[520px] lg:max-w-none">
            <div className="dd-hero-art-card aspect-[5/4] w-full sm:aspect-[4/3]">
              <img
                src="/images/hero-compass-gold.webp"
                alt="A brass compass on dark stone, the Drainers and Drivers course graphic"
                width={1400}
                height={1050}
                className="h-full w-full object-cover object-[72%_48%]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* COURSE AT A GLANCE */}
      <section className="border-b border-line bg-sage" aria-label="Course at a glance">
        <div className="mx-auto grid max-w-6xl gap-x-8 gap-y-5 px-5 py-6 sm:grid-cols-2 sm:py-7 lg:grid-cols-4 lg:gap-x-0">
          {HIGHLIGHTS.map((item, index) => (
            <div
              key={item.label}
              className={index > 0 ? "lg:border-l lg:border-line lg:pl-6" : "lg:pr-6"}
            >
              <p className="font-serif text-2xl leading-tight text-ink">{item.label}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* COURSE LESSONS CAROUSEL: all 10 videos */}
      <section id="lessons" className="overflow-hidden border-b border-line bg-paper py-10 sm:py-14">
        <div className="mx-auto max-w-6xl px-5">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue">Course Lessons</p>
            <h2 className="mt-2 font-serif text-4xl text-ink sm:text-5xl">Five days, one short lesson at a time</h2>
            <p className="mt-3 text-base text-muted">
              {course
                ? "Swipe through the lessons and tap any open video to watch it here."
                : "Each day has a morning lesson and an evening message from Tony. Most videos run about 2 to 4 minutes."}
            </p>
          </div>

          {watching ? (
            <div id="watch" className="mt-8 scroll-mt-24">
              <div className="flex items-end justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue">
                    Day&nbsp;{watching.day} <span aria-hidden="true">·</span> {watching.label}
                  </p>
                  <h3 className="mt-1 truncate font-serif text-2xl text-ink sm:text-3xl">{watching.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setWatchingId(null)}
                  className="shrink-0 text-sm text-muted underline-offset-4 hover:text-ink hover:underline"
                >
                  Close
                </button>
              </div>
              <LessonVideo key={watching.id} lessonId={watching.id} title={watching.title} />
            </div>
          ) : null}

          <div className="mt-8">
            <VideoCarousel
              items={items}
              activeId={watchingId}
              onSelect={onSelect}
              ariaLabel="All 10 course videos"
              aside={
                course ? (
                  <Link to="/course" className="text-sm text-blue underline-offset-4 hover:underline">
                    Open your course
                  </Link>
                ) : null
              }
            />
          </div>

          <p className="mt-5 text-sm text-muted">
            The 2026 companion workbook is included. You can download it from your course after you confirm your email.
          </p>
        </div>
      </section>

      {/* FEATURES AND WHAT'S INCLUDED */}
      <section className="border-b border-line bg-paper py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-5">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue">Features</p>
          <h2 className="mt-2 max-w-3xl font-serif text-4xl text-ink sm:text-5xl">
            Built for busy people who actually want to finish
          </h2>
          <p className="mt-3 max-w-2xl text-base text-muted">
            No two-hour lectures or fluff. Confirm your email, open Day 1 right away, and move through five days at a pace that fits real life.
          </p>
          <div className="mt-12 grid gap-x-16 sm:grid-cols-2">
            {FEATURES.map((item) => (
              <article key={item.title} className="border-t border-line py-7">
                <p className="font-serif text-xl leading-none text-blue">{item.number}</p>
                <h3 className="mt-3 font-serif text-3xl leading-tight text-ink">{item.title}</h3>
                <p className="mt-2 max-w-md text-base leading-relaxed text-muted">{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* BENEFITS AND OUTCOMES */}
      <section className="border-b border-line bg-sage py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-5">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue">Benefits</p>
          <h2 className="mt-2 font-serif text-4xl text-ink sm:text-5xl">What changes in five days</h2>
          <p className="mt-3 max-w-2xl text-base text-muted">
            You don't need a brand-new life to feel lighter. You just need to see where your energy has been leaking.
          </p>
          <div className="mt-12 grid gap-x-16 sm:grid-cols-2">
            {OUTCOMES.map((item, index) => (
              <article key={item.title} className="border-t border-line py-7">
                <p className="font-serif text-xl leading-none text-blue">0{index + 1}</p>
                <h3 className="mt-3 font-serif text-3xl leading-tight text-ink">{item.title}</h3>
                <p className="mt-2 max-w-md text-base leading-relaxed text-muted">{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* MEET YOUR INSTRUCTOR */}
      <section className="border-b border-line bg-paper py-14 sm:py-20">
        <div className="mx-auto grid max-w-5xl items-center gap-8 px-5 sm:grid-cols-[0.8fr_1.2fr] sm:gap-10">
          <div className="mx-auto w-full max-w-[280px] sm:max-w-[340px]">
            <div className="dd-portrait-frame aspect-[4/5] w-full">
              <img
                src="/images/tony-grebmeier-portrait.webp"
                alt="Tony Grebmeier portrait"
                width={1000}
                height={1250}
                loading="lazy"
                className="h-full w-full object-cover object-center"
              />
            </div>
          </div>

          <div className="text-center sm:text-left">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue">Meet Your Instructor</p>
            <h2 className="mt-2 font-serif text-4xl text-ink sm:text-5xl">Tony Grebmeier</h2>
            <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted sm:mx-0">
              Tony Grebmeier spent ten years behind the mic in Northern California commercial radio before co-founding ShipOffers in 2001. Along the way, he has interviewed over 500 guests on his own podcast, appeared as a guest on more than 100 others, and put over 35,000 BeFulfilled Journals into hands worldwide. Radio taught him to listen closely and speak to one person at a time, and that is how he teaches this class: plain, honest, and built for real life.
            </p>

            <div className="mt-7 grid grid-cols-3 gap-4 border-y border-line py-5">
              <div>
                <p className="font-serif text-3xl text-ink sm:text-4xl">
                  35,000<span className="text-blue">+</span>
                </p>
                <p className="mt-1 text-xs text-muted">BeFulfilled Journals Worldwide</p>
              </div>
              <div>
                <p className="font-serif text-3xl text-ink sm:text-4xl">
                  500<span className="text-blue">+</span>
                </p>
                <p className="mt-1 text-xs text-muted">Podcast Guests Interviewed</p>
              </div>
              <div>
                <p className="font-serif text-3xl text-ink sm:text-4xl">
                  100<span className="text-blue">+</span>
                </p>
                <p className="mt-1 text-xs text-muted">Podcast Guest Appearances</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* START FREE */}
      <section id="enroll" className="scroll-mt-16 border-b border-line bg-mist py-14 sm:py-20">
        <div className="mx-auto grid max-w-5xl items-center gap-8 px-5 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="text-center lg:text-left">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue">Start Free</p>
            <h2 className="mt-2 font-serif text-4xl text-ink sm:text-5xl">
              {course ? "You are already enrolled." : "Five days to stop running on empty."}
            </h2>
            <p className="mx-auto mt-3 max-w-md text-base text-muted lg:mx-0">
              {course
                ? "Open your course to keep watching the lessons that are open for you."
                : "Confirm your email to open Day 1 and download the 2026 companion workbook free."}
            </p>
            {course ? (
              <Link
                to="/course"
                className="mt-6 inline-flex h-12 items-center justify-center rounded-full bg-blue px-8 text-sm font-semibold tracking-[0.06em] text-white"
              >
                Open Your Course
              </Link>
            ) : (
              <a
                href="#enroll-email"
                className="mt-6 inline-flex h-12 items-center justify-center rounded-full bg-blue px-8 text-sm font-semibold tracking-[0.06em] text-white"
              >
                Start Free Today
              </a>
            )}
          </div>
          {course ? null : <EnrollForm idPrefix="enroll" />}
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-line bg-paper py-14 text-ink sm:py-16">
        <div className="mx-auto max-w-4xl px-5">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-blue">FAQ</p>
          <h2 className="mt-2 font-serif text-3xl text-ink sm:text-4xl">Quick answers before you start</h2>
          <div className="mt-7">
            <FaqAccordion items={FAQ_ITEMS} />
          </div>
        </div>
      </section>
    </Layout>
  );
}
