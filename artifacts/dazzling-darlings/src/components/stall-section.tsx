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
        <figure className="mx-auto mt-16 grid max-w-[980px] items-center gap-8 md:grid-cols-[minmax(0,1fr)_minmax(280px,.72fr)] md:gap-12">
          <img
            src={`${import.meta.env.BASE_URL.replace(/\/$/, '')}/stall-events/diwali-carnival-2025.jpg`}
            alt="Dazzling Darlings jewellery stall at an outdoor Diwali Carnival"
            width="738"
            height="1600"
            loading="lazy"
            decoding="async"
            className="mx-auto block h-auto max-h-[960px] w-full max-w-[460px] object-contain"
            data-testid="img-diwali-carnival-2025"
          />
          <figcaption className="rounded-sm border border-black/10 bg-[#fffdf9] p-6 shadow-sm md:p-8">
            <p className="inline-flex bg-[#d7bd93] px-3 py-2 text-xs font-medium uppercase tracking-[.16em] text-black">
              14th–18th October 2025
            </p>
            <h3 className="mt-5 font-serif text-3xl leading-tight text-black md:text-4xl">Diwali Carnival</h3>
            <p className="mt-4 text-sm leading-relaxed text-black">Max Hospital, Dehradun</p>
          </figcaption>
        </figure>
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
