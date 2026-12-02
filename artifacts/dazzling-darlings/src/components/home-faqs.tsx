import { ChevronDown } from 'lucide-react';
import { Link } from 'wouter';
import { faqItems } from '@/config/faq-items';

export function HomeFaqsSection() {
  return (
    <section className="home-faq-section mx-auto mt-36 max-w-[1440px] px-5 md:px-10" aria-labelledby="home-faq-title">
      <div className="reveal mb-9 flex items-end justify-between gap-6 border-b border-[rgba(107,26,51,.2)] pb-6">
        <div>
          <p className="eyebrow text-muted-foreground">Good to know</p>
          <h2 id="home-faq-title" className="font-serif mt-3 text-5xl leading-none md:text-7xl">FAQS</h2>
        </div>
        <Link href="/pages/faq" className="link-underline eyebrow pb-1" data-testid="link-home-faq-all">All questions</Link>
      </div>
      <div className="home-faq-list border-y border-[rgba(107,26,51,.18)]">
        {faqItems.map(({ question, answer }) => (
          <details key={question} className="home-faq-item border-b border-[rgba(107,26,51,.14)] last:border-b-0">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-5 font-serif text-xl md:text-2xl">
              <span>{question}</span>
              <ChevronDown className="home-faq-chevron h-5 w-5 shrink-0" aria-hidden="true" />
            </summary>
            <p className="max-w-3xl pb-6 pr-8 text-sm leading-relaxed text-muted-foreground">{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
