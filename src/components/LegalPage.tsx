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
        <p className="dd-kicker">{eyebrow}</p>
        <h1 className="dd-heading mt-3 text-4xl sm:text-5xl">{title}</h1>
        <div className="mt-8 space-y-5 text-[1.05rem] leading-7 text-muted">{children}</div>
      </article>
    </Layout>
  );
}
