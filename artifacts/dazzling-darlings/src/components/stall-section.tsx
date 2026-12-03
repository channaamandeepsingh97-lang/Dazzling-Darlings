import { stallEvents } from '@/config/stall-info';

export function StallSection() {
  const eventsInDateOrder = [...stallEvents].sort((a, b) => b.startDate.localeCompare(a.startDate));

  return (
    <section className="home-stall-section mt-36" aria-labelledby="stall-title" data-testid="section-stall">
      <div className="mx-auto max-w-[1440px] px-5 py-20 md:px-10 md:py-28">
        <div className="reveal mb-12">
          <p className="eyebrow text-muted-foreground">Find us in person</p>
          <h2 id="stall-title" className="font-serif mt-4 text-5xl font-bold leading-[.95] md:text-7xl">
            <span className="text-black">IT'S DAZZLING</span>{' '}
            <span className="text-[#6B1A33]">IRL</span>
          </h2>
        </div>
        <div className="event-feature reveal relative isolate overflow-hidden rounded-2xl border border-[rgba(107,26,51,.18)] bg-[#fffdf9] px-6 py-7 shadow-sm md:px-10 md:py-9">
          <svg viewBox="0 0 160 160" className="pointer-events-none absolute -right-5 -top-5 h-36 w-36 text-[#6B1A33] opacity-[.11] md:right-5 md:top-1 md:h-52 md:w-52" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
            <circle cx="80" cy="80" r="58" />
            <circle cx="80" cy="80" r="35" />
            {Array.from({ length: 12 }).map((_, i) => (
              <g key={i} transform={`rotate(${i * 30} 80 80)`}>
                <path d="M80 13 C93 34 99 49 80 67 C61 49 67 34 80 13Z" />
              </g>
            ))}
            <circle cx="80" cy="80" r="8" />
          </svg>
          <div className="relative z-10">
            <p className="eyebrow text-[#6B1A33]">
              <span className="font-semibold">NEXT:</span> <time dateTime="2025-10-14">14th–18th October 2025</time>
            </p>
            <div className="mt-5 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="eyebrow text-muted-foreground">Event</p>
                <h3 className="mt-1 font-serif text-3xl leading-tight text-black md:text-4xl">Diwali Carnival</h3>
              </div>
              <p className="text-sm leading-relaxed text-black md:text-right">
                <span className="eyebrow mr-2 text-[#6B1A33]">Location</span>
                Max Hospital, Dehradun
              </p>
            </div>
          </div>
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
          <figcaption className="eyebrow border-b border-[rgba(107,26,51,.18)] py-4 text-muted-foreground">IRL · At the stall</figcaption>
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
