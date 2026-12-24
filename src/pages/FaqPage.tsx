import { Link } from "react-router-dom";
import FaqAccordion from "../components/FaqAccordion";
import Layout from "../components/Layout";
import { FAQ_ITEMS } from "../lib/faq";

export default function FaqPage() {
  return (
    <Layout>
      <div className="mx-auto max-w-3xl px-5 py-14">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue">FAQ</p>
        <h1 className="mt-3 font-serif text-5xl">Frequently asked questions</h1>
        <p className="mt-4 text-lg text-muted">
          Clear answers about the free 5-day Master Class, the daily emails, and the workbook.
        </p>
        <div className="mt-8">
          <FaqAccordion items={FAQ_ITEMS} />
        </div>
        <Link
          to="/#enroll"
          className="mt-8 inline-flex rounded-full bg-blue px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-2"
        >
          Start Day 1
        </Link>
      </div>
    </Layout>
  );
}
