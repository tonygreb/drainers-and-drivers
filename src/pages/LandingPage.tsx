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
  { label: "5 focused days", detail: "One lesson and one evening message each day" },
  { label: "Short videos", detail: "Most lessons run about 2 to 4 minutes" },
  { label: "Self-paced access", detail: "Unlocked days stay available to rewatch" },
  { label: "100% free", detail: "Lessons, evening messages, and the workbook" },
];

const FEATURES = [
  {
    number: "01",
    title: "Daily video lessons",
    text: "Each day pairs a short lesson with an evening message from Tony, so the teaching stays brief and usable.",
  },
  {
    number: "02",
    title: "Drainers vs. Drivers framework",
    text: "You will name the habits and distractions that drain your energy and the work and people that drive you.",
  },
  {
    number: "03",
    title: "Guided daily reflection",
    text: "The 2026 workbook gives you a place to write what you notice and turn those notes into a clear next step.",
  },
  {
    number: "04",
    title: "Progress tracking",
    text: "Mark each lesson complete in the course portal, and keep a local copy of that progress on your device.",
  },
  {
    number: "05",
    title: "Watch anywhere",
    text: "Open the course on desktop or mobile. After a day unlocks, you can rewatch it and download the workbook again.",
  },
  {
    number: "06",
    title: "A simple 5-day drip",
    text: "Day 1 opens after you confirm your email. Each later day opens 24 hours after the last and also arrives in your inbox.",
  },
];

const OUTCOMES = [
  {
    title: "Spot hidden energy leaks",
    text: "You will audit your days in real time and notice the habits and distractions that quietly drain you.",
  },
  {
    title: "See what keeps old patterns in place",
    text: "You will look honestly at the beliefs and stories that keep you stuck in draining obligations.",
  },
  {
    title: "Focus on high-energy drivers",
    text: "You will name the work and the people that give you energy and start building your week around them.",
  },
  {
    title: "Leave with one clear commitment",
    text: "By Day 5 you will review the week, bring it into focus, and turn a week of honest notes into a single commitment you can carry forward.",
  },
];

export default function LandingPage() {
  // If the visitor already has a course session, the carousel can play unlocked lessons right here.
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
              Free 5-Day Master Class
            </p>
            <h1 className="mt-4 font-serif text-[2.85rem] leading-[0.98] tracking-tight text-ink sm:text-6xl lg:text-[4.4rem]">
              See what drains you and choose what{" "}
              <span className="dd-hero-accent italic">drives you</span>
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-[1.02rem] leading-relaxed text-muted sm:text-lg lg:mx-0">
              Over five focused days with Tony Grebmeier, you will name the habits and distractions that quietly drain your energy and build the drivers that bring you back to what matters.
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
                  Start Class Free
                </a>
              )}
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
      <section className="border-b border-line bg-sage py-8 sm:py-10" aria-label="Course at a glance">
        <div className="mx-auto grid max-w-6xl gap-3 px-5 sm:grid-cols-2 lg:grid-cols-4">
          {HIGHLIGHTS.map((item) => (
            <div key={item.label} className="dd-highlight rounded-2xl px-4 py-4">
              <p className="font-serif text-2xl leading-tight text-ink">{item.label}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* COURSE LESSONS CAROUSEL: all 10 videos */}
      <section id="lessons" className="overflow-hidden border-b border-line bg-paper py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-5">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue">Course Lessons</p>
            <h2 className="mt-2 font-serif text-4xl text-ink sm:text-5xl">Five days to reclaim your energy and focus</h2>
            <p className="mt-3 text-base text-muted">
              {course
                ? "Swipe through the lessons and tap any unlocked video to watch it here."
                : "Each day pairs a short lesson with an evening message from Tony, and most videos run about two to four minutes."}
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
            A companion workbook is included, and you can download it from your course after you confirm your email.
          </p>
        </div>
      </section>

      {/* FEATURES AND WHAT'S INCLUDED */}
      <section className="border-b border-line bg-mist py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-5">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue">Features</p>
          <h2 className="mt-2 font-serif text-4xl text-ink sm:text-5xl">What is included</h2>
          <p className="mt-3 max-w-2xl text-base text-muted">
            Everything in the class is built around the real 5-day course: short videos, the Drainers and Drivers framework, the workbook, and a course portal you can return to.
          </p>
          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((item) => (
              <article key={item.title} className="dd-feature-card rounded-2xl p-5">
                <p className="font-serif text-2xl leading-none text-blue">{item.number}</p>
                <h3 className="mt-3 font-serif text-2xl leading-tight text-ink">{item.title}</h3>
                <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* BENEFITS AND OUTCOMES */}
      <section className="border-b border-line bg-sage py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-5">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue">Benefits</p>
          <h2 className="mt-2 font-serif text-4xl text-ink sm:text-5xl">What you will walk away with</h2>
          <p className="mt-3 max-w-2xl text-base text-muted">
            By Day 5, the class is designed to leave you with a clearer read on your energy and one commitment you can carry forward.
          </p>
          <div className="mt-9 grid gap-4 sm:grid-cols-2">
            {OUTCOMES.map((item, index) => (
              <article key={item.title} className="dd-day flex gap-4 rounded-2xl border border-line bg-paper p-5">
                <span className="font-serif text-2xl leading-none text-blue">0{index + 1}</span>
                <div>
                  <h3 className="font-serif text-2xl leading-tight text-ink">{item.title}</h3>
                  <p className="mt-1.5 text-[0.95rem] leading-relaxed text-muted">{item.text}</p>
                </div>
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
              Tony is an entrepreneur, speaker, and coach who started his career behind a Northern California
              radio microphone before co-founding ShipOffers and building companies for over two
              decades. Today he helps leaders cut the noise and build lives that actually fulfill
              them from his farm in Colorado.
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
              {course ? "You are already enrolled." : "Day 1 is ready when you are."}
            </h2>
            <p className="mx-auto mt-3 max-w-md text-base text-muted lg:mx-0">
              {course
                ? "Open your course to keep watching the lessons that have unlocked for you."
                : "Enter your first name and email, then confirm the link we send to unlock Day 1."}
            </p>
            {course ? (
              <Link
                to="/course"
                className="mt-6 inline-flex h-12 items-center justify-center rounded-full bg-blue px-8 text-sm font-semibold tracking-[0.06em] text-white"
              >
                Open Your Course
              </Link>
            ) : null}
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
