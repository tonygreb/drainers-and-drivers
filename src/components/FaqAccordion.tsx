import { useState } from "react";
import type { FaqItem } from "../lib/faq";

type FaqAccordionProps = {
  items: FaqItem[];
  dark?: boolean;
};

export default function FaqAccordion({ items }: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="divide-y divide-line rounded-3xl border border-line bg-mist text-ink">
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
                <span className="shrink-0 text-xs font-semibold uppercase tracking-[0.14em] text-blue" aria-hidden="true">
                  {open ? "Close" : "Open"}
                </span>
              </button>
            </h3>
            {open ? (
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                className="px-5 pb-5 text-muted"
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
