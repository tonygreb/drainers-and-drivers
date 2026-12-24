import type { ReactNode } from "react";
import Layout from "./Layout";

type LegalPageProps = {
  eyebrow: string;
  title: string;
  children: ReactNode;
};

export default function LegalPage({ eyebrow, title, children }: LegalPageProps) {
  return (
    <Layout>
      <article className="mx-auto max-w-3xl px-5 py-14">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue">{eyebrow}</p>
        <h1 className="mt-3 font-serif text-5xl text-ink">{title}</h1>
        <div className="mt-8 space-y-5 text-[1.05rem] leading-7 text-muted">{children}</div>
      </article>
    </Layout>
  );
}
