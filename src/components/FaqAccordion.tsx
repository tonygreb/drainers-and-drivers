import { useState } from "react";
import type { FaqItem } from "../lib/faq";

type FaqAccordionProps = {
  items: FaqItem[];
  dark?: boolean;
};

export default function FaqAccordion({ items, dark = false }: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div
      className={
        dark
          ? "divide-y divide-white/10 rounded-2xl border border-white/10 bg-charcoal-2 text-cream"
          : "divide-y divide-[rgba(17,17,16,0.12)] rounded-3xl border hairline bg-cream-2"
      }
    >
      {items.map((item, index) => {
        const open = openIndex === index;
        const panelId = `faq-panel-${index}`;
        const buttonId = `faq-button-${index}`;
        return (
          <div key={item.question}>
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:py-5"
                onClick={() => setOpenIndex(open ? null : index)}
              >
                <span className="font-medium">{item.question}</span>
                <span className="shrink-0 text-xs font-semibold uppercase tracking-[0.14em] text-bronze" aria-hidden="true">
                  {open ? "Close" : "Open"}
                </span>
              </button>
            </h3>
            {open ? (
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                className={dark ? "px-5 pb-5 text-sm text-cream/70" : "px-5 pb-5 text-muted"}
              >
                {item.answer}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
