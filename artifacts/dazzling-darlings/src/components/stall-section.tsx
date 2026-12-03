import { stallEvents } from '@/config/stall-info';

export function StallSection() {
  const eventsInDateOrder = [...stallEvents].sort((a, b) => b.startDate.localeCompare(a.startDate));

  return (
    <section className="home-stall-section mt-36" aria-labelledby="stall-title" data-testid="section-stall">
      <div className="mx-auto max-w-[1440px] px-5 py-20 md:px-10 md:py-28">
        <div className="reveal mb-12">
          <p className="eyebrow text-muted-foreground">Find us in person</p>
          <h2 id="stall-title" className="font-serif mt-4 text-5xl leading-[.95] md:text-7xl">DAZZLING DARLINGS IRL</h2>
        </div>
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
        <figure className="mx-auto mt-16 max-w-[720px]">
          <img
            src={`${import.meta.env.BASE_URL.replace(/\/$/, '')}/stall-events/dazzling-darlings-at-the-stall.webp`}
            alt="Dazzling Darlings stall display with its logo cloth and handwritten notes"
            loading="lazy"
            decoding="async"
            className="block h-auto max-h-[900px] w-full object-contain"
            data-testid="img-dazzling-darlings-stall"
          />
          <figcaption className="eyebrow border-b border-[rgba(107,26,51,.18)] py-4 text-muted-foreground">Dazzling Darlings · At the stall</figcaption>
        </figure>
      </div>
    </section>
  );
}
