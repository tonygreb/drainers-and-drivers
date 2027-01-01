import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import EnergyFlip from "../components/EnergyFlip";
import EnrollForm from "../components/EnrollForm";
import FaqAccordion from "../components/FaqAccordion";
import Layout from "../components/Layout";
import LessonVideo from "../components/LessonVideo";
import { fetchCourse, type CourseState } from "../lib/api";
import { FAQ_ITEMS } from "../lib/faq";
import { VIDEO_CATALOG } from "../lib/videoCatalog";

const DAYS = [
  { day: 1, title: "Drainers and Drivers" },
  { day: 2, title: "Vulnerability and Belief" },
  { day: 3, title: "Patterns" },
  { day: 4, title: "Review" },
  { day: 5, title: "Awareness" },
];

function Wave({ fill }: { fill: string }) {
  return (
    <svg className="dd-wave" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 42C180 88 360 8 540 40C720 72 900 18 1080 46C1260 74 1350 52 1440 36V90H0Z" fill={fill} />
    </svg>
  );
}

export default function LandingPage() {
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

  function openDay(day: number) {
    const lesson = VIDEO_CATALOG.find((entry) => entry.day === day && entry.label.startsWith("Lesson"));
    if (!lesson) return;
    const unlocked = course ? lesson.day <= course.unlockedDay : false;
    if (!unlocked) {
      if (!course) scrollToEnroll();
      return;
    }
    setWatchingId(lesson.id);
    window.setTimeout(() => {
      document.getElementById("watch")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 30);
  }

  const watching = watchingId ? VIDEO_CATALOG.find((entry) => entry.id === watchingId) : undefined;

  return (
    <Layout>
      <section className="dd-play-hero">
        <div className="dd-play-hero-inner mx-auto max-w-6xl px-5 pb-8 pt-8 sm:pt-12">
          <div className="dd-play-hero-copy">
            <p className="dd-play-kicker">Free 5-day class</p>
            <h1 className="dd-play-title">Reclaim your energy in under five minutes a day</h1>
            <p className="dd-play-sub">
              You'll feel the lift in the first few minutes, at work and at home. Stick with it for five days and watch the breakthrough happen.
            </p>
            {course ? (
              <Link to="/course" className="dd-btn-sun">
                Continue Your Class
              </Link>
            ) : (
              <a href="#enroll" className="dd-btn-sun">
                Start My Breakthrough
              </a>
            )}
            <p className="dd-play-micro">Free. Five days. Less than five minutes a day.</p>
          </div>
          <EnergyFlip />
        </div>
        <Wave fill="#ffffff" />
      </section>

      <section className="dd-story bg-paper">
        <div className="mx-auto max-w-3xl px-5 pb-6 pt-4">
          <p className="dd-kicker">Drained</p>
          <h2 className="dd-heading mt-2 text-3xl sm:text-5xl">The day fills up, and your energy leaks out.</h2>
          <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
            Some habits and commitments quietly drain you. Others fuel you. Most days, they blur together.
          </p>
        </div>
        <Wave fill="#376cbe" />
      </section>

      <section id="lessons" className="dd-days">
        <div className="mx-auto max-w-6xl px-5 pb-8 pt-10">
          <p className="dd-play-kicker">Five days</p>
          <h2 className="dd-play-title dd-play-title-sm">One short lesson at a time</h2>
          <p className="dd-play-sub">
            You'll feel the lift in the first few minutes. Stick with it for five days and watch the breakthrough happen.
          </p>

          {watching ? (
            <div id="watch" className="dd-watch mt-8 scroll-mt-24">
              <div className="flex items-end justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue">
                    Day {watching.day}
                  </p>
                  <h3 className="dd-heading mt-1 text-2xl">{watching.title}</h3>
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

          <div className="dd-day-grid mt-8">
            {DAYS.map((item) => (
              <button
                key={item.day}
                type="button"
                className="dd-day-card"
                onClick={() => openDay(item.day)}
              >
                <span className="dd-day-num">0{item.day}</span>
                <span className="dd-day-title">{item.title}</span>
              </button>
            ))}
          </div>
        </div>
        <Wave fill="#eef4fc" />
      </section>

      <section className="dd-story bg-pale">
        <div className="mx-auto max-w-3xl px-5 pb-6 pt-4">
          <p className="dd-kicker">Recharged</p>
          <h2 className="dd-heading mt-2 text-3xl sm:text-5xl">Tell them apart, then make room for what drives you.</h2>
          <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
            In five short days, learn to spot what drains you and what gives energy back.
          </p>
          {course ? (
            <Link to="/course" className="dd-btn-sun mt-6">
              Continue Your Class
            </Link>
          ) : (
            <a href="#enroll" className="dd-btn-sun mt-6">
              Start Free
            </a>
          )}
        </div>
        <Wave fill="#ffffff" />
      </section>

      <section className="bg-paper py-10 sm:py-14">
        <div className="mx-auto flex max-w-3xl items-center gap-4 px-5 sm:gap-6">
          <img
            src="/images/tony-grebmeier-portrait.webp"
            alt="Tony Grebmeier"
            width={1000}
            height={1250}
            loading="lazy"
            className="dd-instructor-photo"
          />
          <div>
            <p className="dd-kicker">Your instructor</p>
            <h2 className="dd-heading mt-1 text-2xl sm:text-3xl">Tony Grebmeier</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
              Tony started ShipOffers in his garage in 2001 and spent the next 25 years as co-founder growing it into a 12x Inc. 5000 company. He teaches this class in plain language, one short lesson at a time.
            </p>
            <p className="mt-2 text-xs leading-relaxed text-muted sm:text-sm">
              Co-Founder and Co-Chair, ShipOffers
            </p>
          </div>
        </div>
      </section>

      <section id="enroll" className="scroll-mt-16 bg-mist py-12 sm:py-16">
        <div className="mx-auto grid max-w-5xl items-center gap-8 px-5 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="text-center lg:text-left">
            <p className="dd-kicker">Start free</p>
            <h2 className="dd-heading mt-2 text-3xl sm:text-4xl">
              {course ? "You are already enrolled." : "Five days to stop running on empty."}
            </h2>
            <p className="mx-auto mt-3 max-w-md text-base text-muted lg:mx-0">
              {course
                ? "Open your course to keep watching the lessons that are open for you."
                : "Confirm your email to open Day 1. The class is free."}
            </p>
          </div>
          {course ? (
            <Link to="/course" className="dd-btn-sun">
              Open Your Course
            </Link>
          ) : (
            <EnrollForm idPrefix="enroll" />
          )}
        </div>
      </section>

      <section className="bg-paper py-12 text-ink sm:py-16">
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
