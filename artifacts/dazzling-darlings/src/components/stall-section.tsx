import { stallEvents } from '@/config/stall-info';

export function StallSection() {
  const eventsInDateOrder = [...stallEvents].sort((a, b) => b.startDate.localeCompare(a.startDate));

  return (
    <section className="home-stall-section mt-36" aria-labelledby="stall-title" data-testid="section-stall">
      <div className="mx-auto max-w-[1440px] px-5 py-20 md:px-10 md:py-28">
        <div className="reveal mb-12">
          <p className="eyebrow text-muted-foreground">Find us in person</p>
          <h2 id="stall-title" className="font-serif mt-4 text-5xl font-bold leading-[.95] md:text-7xl">
            <span className="text-black">Dazzling</span>{' '}
            <span className="text-black">IRL</span>
          </h2>
        </div>
        <figure className="reveal group mx-auto mt-5 w-full max-w-[900px]" data-testid="figure-irl-stall">
          <div className="overflow-hidden rounded-2xl border border-[rgba(107,26,51,.2)] bg-[#fffdf9] p-2 shadow-[0_18px_50px_rgba(26,18,18,.12)] md:p-3">
            <img
              src={`${import.meta.env.BASE_URL.replace(/\/$/, '')}/stall-events/irl-stall-photo.webp`}
              alt="Boutique stall display with a branded cloth and handwritten notes"
              width="1100"
              height="1322"
              loading="lazy"
              decoding="async"
              className="h-auto max-h-[900px] w-full rounded-xl object-contain transition-transform duration-700 group-hover:scale-[1.01]"
              data-testid="img-irl-stall"
            />
          </div>
          <figcaption className="event-feature relative isolate mt-4 overflow-hidden rounded-2xl border border-[rgba(107,26,51,.18)] bg-[#fffdf9] px-5 py-5 shadow-sm md:px-8 md:py-7">
            <div className="relative z-10 grid gap-4 md:grid-cols-3 md:items-center">
              <time className="eyebrow text-black" dateTime="2025-10-14">14th–18th October 2025</time>
              <div>
                <h3 className="font-serif text-2xl text-[#6B1A33] md:text-3xl">Diwali Carnival</h3>
              </div>
              <p className="text-sm text-black md:text-right">Max Hospital Dehradun</p>
            </div>
          </figcaption>
        </figure>
        <div className="grid gap-8 md:grid-cols-2 md:gap-10" aria-label="Stall events ordered by date">
          {eventsInDateOrder.map((event) => (
            <article key={event.id} className="stall-event-card">
              <img
                src={`${import.meta.env.BASE_URL.replace(/\/$/, '')}${event.image}`}
                alt={event.alt}
                loading="lazy"
                decoding="async"
                className="aspect-[4/5] w-full object-cover"
              />
              <div className="border-b border-[rgba(107,26,51,.18)] py-5">
                <time className="eyebrow text-muted-foreground" dateTime={event.startDate}>{event.dateLabel}</time>
                <h3 className="mt-2 font-serif text-3xl text-[#6B1A33]">{event.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{event.venue}, {event.city}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
