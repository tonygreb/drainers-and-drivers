import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import EnrollForm from "../components/EnrollForm";
import FaqAccordion from "../components/FaqAccordion";
import HeroMedia from "../components/HeroMedia";
import Layout from "../components/Layout";
import LessonVideo from "../components/LessonVideo";
import VideoCarousel, { type CarouselItem } from "../components/VideoCarousel";
import { fetchCourse, type CourseState } from "../lib/api";
import { FAQ_ITEMS } from "../lib/faq";
import { VIDEO_CATALOG } from "../lib/videoCatalog";

const HIGHLIGHTS = [
  { label: "5 focused days", detail: "A short lesson each day, with evening messages on Days 1 through 4." },
  { label: "Short videos", detail: "Watch a lesson, then take the idea into the rest of your day." },
  {
    label: "Go at your pace",
    detail: "Watch on desktop or mobile and revisit any day whenever you want.",
  },
  {
    label: "100% free",
    detail: "All five days, evening notes, and the companion workbook included.",
  },
];

const FEATURES = [
  {
    number: "01",
    title: "Five short morning lessons",
    text: "Each video gives you one clear idea from Tony to carry into your day.",
  },
  {
    number: "02",
    title: "Evening check-in messages",
    text: "A short note arrives in the evening on Days 1 through 4 to help you pause, notice what pulled your energy, and reset before tomorrow.",
  },
  {
    number: "03",
    title: "The companion workbook",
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
      <section className="dd-hero">
        <HeroMedia />
        <div className="dd-hero-scrim" aria-hidden="true" />
        <div className="relative mx-auto flex min-h-[inherit] max-w-6xl items-start px-5 pb-16 pt-12 sm:items-center sm:pb-20 sm:pt-16 lg:pt-20">
          <div className="dd-hero-copy dd-reveal">
            <p className="dd-kicker">Free 5-day Master Class with Tony Grebmeier</p>
            <h1 className="dd-hero-title">Five days to reclaim your energy and focus</h1>
            <p className="mt-5 max-w-xl text-[1.02rem] leading-relaxed text-muted sm:text-lg">
              Some habits and commitments quietly drain you, and others fuel you. In five short days, learn to tell them apart and make more room for what drives you.
            </p>

            <ul className="dd-hero-benefits">
              <li>A short evening message to help you reset before tomorrow.</li>
              <li>A companion workbook so you can get your drainers and drivers down on paper.</li>
            </ul>

            <div className="mt-8 flex flex-col items-start">
              {course ? (
                <Link to="/course" className="dd-btn w-full sm:w-auto">
                  Continue Your Class
                </Link>
              ) : (
                <a href="#enroll" className="dd-btn w-full sm:w-auto">
                  Start Day 1 Free
                </a>
              )}
              <p className="mt-3 text-sm text-muted">
                100% free. Confirm your email and Day 1 opens right away.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-mist" aria-label="Course at a glance">
        <div className="mx-auto grid max-w-6xl gap-x-8 gap-y-5 px-5 py-8 sm:grid-cols-2 sm:py-10 lg:grid-cols-4">
          {HIGHLIGHTS.map((item) => (
            <div key={item.label}>
              <p className="dd-heading text-lg leading-tight">{item.label}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="lessons" className="overflow-hidden bg-paper py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-5">
          <div className="max-w-2xl">
            <p className="dd-kicker">Course Lessons</p>
            <h2 className="dd-heading mt-2 text-3xl sm:text-4xl">Five days, one short lesson at a time</h2>
            <p className="mt-3 text-base text-muted">
              {course
                ? "Swipe through the lessons and tap any open video to watch it here."
                : "Each day has a short lesson from Tony. Days 1 through 4 also include an evening message."}
            </p>
          </div>

          {watching ? (
            <div id="watch" className="mt-8 scroll-mt-24">
              <div className="flex items-end justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue">
                    Day&nbsp;{watching.day} <span aria-hidden="true">·</span> {watching.label}
                  </p>
                  <h3 className="dd-heading mt-1 truncate text-2xl sm:text-3xl">{watching.title}</h3>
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
            The companion workbook is included. You can download it from your course after you confirm your email.
          </p>
        </div>
      </section>

      <section className="bg-mist py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-5">
          <p className="dd-kicker">Features</p>
          <h2 className="dd-heading mt-2 max-w-3xl text-3xl sm:text-4xl">
            Built for busy people who actually want to finish
          </h2>
          <p className="mt-3 max-w-2xl text-base text-muted">
            No two-hour lectures or fluff. Confirm your email, open Day 1 right away, and move through five days at a pace that fits real life.
          </p>
          <div className="mt-12 grid gap-x-16 sm:grid-cols-2">
            {FEATURES.map((item) => (
              <article key={item.title} className="py-7">
                <p className="text-sm font-semibold tracking-[0.16em] text-blue">{item.number}</p>
                <h3 className="dd-heading mt-3 text-2xl leading-tight">{item.title}</h3>
                <p className="mt-2 max-w-md text-base leading-relaxed text-muted">{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-paper py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-5">
          <p className="dd-kicker">Benefits</p>
          <h2 className="dd-heading mt-2 text-3xl sm:text-4xl">What changes in five days</h2>
          <p className="mt-3 max-w-2xl text-base text-muted">
            You don't need a brand-new life to feel lighter. You just need to see where your energy has been leaking.
          </p>
          <div className="mt-12 grid gap-x-16 sm:grid-cols-2">
            {OUTCOMES.map((item, index) => (
              <article key={item.title} className="py-7">
                <p className="text-sm font-semibold tracking-[0.16em] text-blue">0{index + 1}</p>
                <h3 className="dd-heading mt-3 text-2xl leading-tight">{item.title}</h3>
                <p className="mt-2 max-w-md text-base leading-relaxed text-muted">{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-pale py-14 sm:py-20">
        <div className="mx-auto grid max-w-5xl items-center gap-8 px-5 sm:grid-cols-[0.8fr_1.2fr] sm:gap-10">
          <div className="mx-auto w-full max-w-[280px] sm:max-w-[340px]">
            <div className="dd-portrait aspect-[4/5] w-full">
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
            <p className="dd-kicker">Meet Your Instructor</p>
            <h2 className="dd-heading mt-2 text-3xl sm:text-4xl">Tony Grebmeier</h2>
            <div className="mx-auto mt-4 max-w-xl space-y-4 text-base leading-relaxed text-muted sm:mx-0">
              <p>
                Tony knows firsthand what it feels like to build a big life and still feel stretched thin. He started ShipOffers in his garage in 2001 while raising a young family and spent the next 25 years as CEO growing it into an 11x Inc. 5000 company. Along the way, he learned the hard way that being busy is not the same as being fulfilled, and that the wrong habits and commitments will quietly drain your energy if you do not protect it.
              </p>
              <p>
                That is why he teaches. After years of coaching entrepreneurs, creating the BeFulfilled Journal, and sitting down with hundreds of guests on his podcast to talk honestly about what actually works in life and business, Tony shares the exact tools he uses himself. A decade in Northern California radio taught him to skip the fluff and speak to one person at a time, so everything in this class is plain, practical, and built to help you make real changes starting today.
              </p>
            </div>

            <p className="mx-auto mt-6 max-w-xl pt-4 text-xs leading-relaxed tracking-[0.02em] text-muted sm:mx-0 sm:text-sm">
              Co-Founder and Co-Chair, ShipOffers · Creator of the BeFulfilled Journal · Host of The Real Stories Behind Success
            </p>
          </div>
        </div>
      </section>

      <section id="enroll" className="scroll-mt-16 bg-paper py-14 sm:py-20">
        <div className="mx-auto grid max-w-5xl items-center gap-8 px-5 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="text-center lg:text-left">
            <p className="dd-kicker">Start Free</p>
            <h2 className="dd-heading mt-2 text-3xl sm:text-4xl">
              {course ? "You are already enrolled." : "Five days to stop running on empty."}
            </h2>
            <p className="mx-auto mt-3 max-w-md text-base text-muted lg:mx-0">
              {course
                ? "Open your course to keep watching the lessons that are open for you."
                : "Confirm your email to open Day 1 and download the companion workbook free."}
            </p>
            {course ? (
              <Link to="/course" className="dd-btn mt-6">
                Open Your Course
              </Link>
            ) : (
              <a href="#enroll-email" className="dd-btn mt-6">
                Start Day 1 Free
              </a>
            )}
          </div>
          {course ? null : <EnrollForm idPrefix="enroll" />}
        </div>
      </section>

      <section className="bg-mist py-14 text-ink sm:py-16">
        <div className="mx-auto max-w-4xl px-5">
          <p className="dd-kicker">FAQ</p>
          <h2 className="dd-heading mt-2 text-3xl sm:text-4xl">Quick answers before you start</h2>
          <div className="mt-7">
            <FaqAccordion items={FAQ_ITEMS} />
          </div>
        </div>
      </section>
    </Layout>
  );
}
