import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import EnergyFlip from "../components/EnergyFlip";
import EnrollForm from "../components/EnrollForm";
import FaqAccordion from "../components/FaqAccordion";
import Layout from "../components/Layout";
import Reveal from "../components/Reveal";
import { fetchCourse, type CourseState } from "../lib/api";
import { FAQ_ITEMS } from "../lib/faq";

const DAYS = [
  { num: "01", name: "Commitment", desc: "Sort your real drainers from your drivers on paper." },
  { num: "02", name: "Belief", desc: "Spot the hidden beliefs keeping old patterns alive." },
  { num: "03", name: "Patterns", desc: "Catch the repeating loops and see what they cost you." },
  { num: "04", name: "Review", desc: "Decide what deserves more of your time and energy." },
  { num: "05", name: "Awareness", desc: "Lock in the shift with a closing message and plan." },
];

function Art({
  stem,
  alt,
  width,
  height,
}: {
  stem: string;
  alt: string;
  width: number;
  height: number;
}) {
  return (
    <picture>
      <source
        type="image/avif"
        srcSet={`/images/${stem}-640.avif 640w, /images/${stem}-1024.avif 1024w`}
        sizes="(max-width: 768px) 92vw, 520px"
      />
      <source
        type="image/webp"
        srcSet={`/images/${stem}-640.webp 640w, /images/${stem}-1024.webp 1024w`}
        sizes="(max-width: 768px) 92vw, 520px"
      />
      <img src={`/images/${stem}-1024.webp`} alt={alt} width={width} height={height} loading="lazy" />
    </picture>
  );
}

export default function LandingPage() {
  const [course, setCourse] = useState<CourseState | null>(null);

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

  return (
    <Layout>
      <section className="v3-hero">
        <div className="v3-hero-inner">
          <p className="v3-eyebrow">Free 5-day class · Gain clarity now</p>
          <h1>
            Drop your drainers.
            <br />
            <span>Fuel your drivers.</span>
          </h1>
          <p className="v3-hero-sub">
            Less than five minutes a day. Have a breakthrough and reclaim your energy.
          </p>
          <EnergyFlip />
          {course ? (
            <Link to="/course" className="v3-cta">
              Continue Your Class
            </Link>
          ) : (
            <a href="#enroll" className="v3-cta">
              Start Free Now
            </a>
          )}
          <p className="v3-cta-meta">100% free · 5 days · Includes 2027 workbook PDF</p>
        </div>
      </section>

      <section className="v3-contrast">
        <Reveal className="v3-wrap">
          <p className="v3-sec-eyebrow">The simple shift</p>
          <h2>Two columns. Total clarity.</h2>
          <div className="v3-split">
            <article className="v3-split-box is-drainer v3-lift">
              <div className="v3-split-photo">
                <Art
                  stem="dd-drainer"
                  alt="A tired woman at a cluttered desk on a gray winter morning, phone buzzing with notifications"
                  width={1024}
                  height={682}
                />
                <span className="v3-photo-tag">Drainer</span>
              </div>
              <div className="v3-split-body">
                <h3>What drains you</h3>
                <ul>
                  <li><span className="v3-dot is-x">×</span><span>Packed calendars that leave you empty by 3 PM.</span></li>
                  <li><span className="v3-dot is-x">×</span><span>Repeating habits you never stop to question.</span></li>
                  <li><span className="v3-dot is-x">×</span><span>Carrying every commitment around in your head.</span></li>
                </ul>
              </div>
            </article>
            <article className="v3-split-box is-driver v3-lift">
              <div className="v3-split-photo">
                <Art
                  stem="dd-driver"
                  alt="An energized man walking a snowy path at golden sunrise"
                  width={1024}
                  height={682}
                />
                <span className="v3-photo-tag">Driver</span>
              </div>
              <div className="v3-split-body">
                <h3>What drives you</h3>
                <ul>
                  <li><span className="v3-dot is-check">✓</span><span>Clear boundaries on what gets your best hours.</span></li>
                  <li><span className="v3-dot is-check">✓</span><span>Energy that actually lasts when you get home.</span></li>
                  <li><span className="v3-dot is-check">✓</span><span>A simple 5-minute daily reset you can keep.</span></li>
                </ul>
              </div>
            </article>
          </div>
        </Reveal>
      </section>

      <section id="lessons" className="v3-days">
        <Reveal className="v3-wrap">
          <p className="v3-sec-eyebrow">Less than five minutes a day</p>
          <h2>Five days. One breakthrough.</h2>
          <p className="v3-days-sub">
            One short morning video and one short evening message for five straight days. Free.
          </p>
          <div className="v3-days-grid">
            {DAYS.map((day) => (
              <article key={day.num} className="v3-day v3-lift">
                <span className="v3-day-num">{day.num}</span>
                <div>
                  <h3>{day.name}</h3>
                  <p>{day.desc}</p>
                </div>
              </article>
            ))}
          </div>
          <div className="v3-rhythm">
            <span>Morning video</span>
            <span>Evening message</span>
            <span>100% free access</span>
          </div>
        </Reveal>
      </section>

      <section className="v3-workbook">
        <Reveal className="v3-wb-grid">
          <div className="v3-wb-art">
            <picture>
              <source type="image/avif" srcSet="/images/dd-workbook-2027-360.avif 360w, /images/dd-workbook-2027-720.avif 720w" sizes="(max-width: 768px) 250px, 360px" />
              <source type="image/webp" srcSet="/images/dd-workbook-2027-360.webp 360w, /images/dd-workbook-2027-720.webp 720w" sizes="(max-width: 768px) 250px, 360px" />
              <img
                src="/images/dd-workbook-2027-720.webp"
                alt="The 2027 Drainers and Drivers Workbook, free PDF"
                width={720}
                height={956}
                loading="lazy"
              />
            </picture>
          </div>
          <div className="v3-wb-copy">
            <p className="v3-sec-eyebrow v3-wb-eyebrow">Included free on day one</p>
            <h2>Free 2027 workbook included.</h2>
            <p>
              Stop trying to sort your week in your head. Download the printable 2027 Drainers and Drivers Workbook free the moment you join and map all five days on paper.
            </p>
            <div className="v3-wb-pills">
              <span>Printable PDF</span>
              <span>All 5 days</span>
              <span>Zero cost</span>
            </div>
          </div>
        </Reveal>
      </section>

      <section id="enroll" className="v3-final">
        <Reveal className="v3-wrap">
          <h2>Gain clarity now.</h2>
          <p>Free 5-day class. Less than five minutes a day. Reclaim your energy starting today.</p>
          <div className="v3-enroll">
            {course ? (
              <Link to="/course" className="v3-cta">
                Open Your Course
              </Link>
            ) : (
              <EnrollForm idPrefix="enroll" submitLabel="Start Free Now" />
            )}
          </div>
          <p className="v3-final-micro">100% free · No credit card · Instant Day 1 + 2027 workbook</p>
        </Reveal>
      </section>

      <section className="v3-faq">
        <div className="v3-wrap">
          <p className="v3-sec-eyebrow">FAQ</p>
          <h2>Quick answers before you start</h2>
          <FaqAccordion items={FAQ_ITEMS} />
        </div>
      </section>
    </Layout>
  );
}
