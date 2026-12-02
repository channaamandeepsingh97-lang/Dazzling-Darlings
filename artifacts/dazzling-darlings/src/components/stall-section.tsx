import { MapPin, CalendarDays } from 'lucide-react';
import { stallInfo } from '@/config/stall-info';

const photoSlots = [0, 1, 2];

export function StallSection() {
  return (
    <section className="home-stall-section mt-36" aria-labelledby="stall-title" data-testid="section-stall">
      <div className="mx-auto max-w-[1440px] px-5 py-20 md:px-10 md:py-28">
        <div className="reveal mb-12">
          <p className="eyebrow text-muted-foreground">Find us in person</p>
          <h2 id="stall-title" className="font-serif mt-4 text-5xl leading-[.95] md:text-7xl">MEET US AT A STALL</h2>
        </div>
        <div className="grid gap-10 md:grid-cols-12 md:items-end">
          <div className="grid grid-cols-2 gap-3 md:col-span-7 md:grid-cols-3 md:gap-5" aria-label="Stall photo gallery">
            {photoSlots.map((slot) => {
              const photo = stallInfo.photos[slot];
              return photo ? (
                <img
                  key={slot}
                  src={photo.src}
                  alt={photo.alt}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[4/5] w-full object-cover"
                />
              ) : (
                <div
                  key={slot}
                  className="stall-photo-placeholder grid aspect-[4/5] place-content-center gap-3 px-3 text-center"
                  role="img"
                  aria-label={`Stall photo ${slot + 1} will be added`}
                >
                  <span className="eyebrow">Stall photo {String(slot + 1).padStart(2, '0')}</span>
                  <span className="font-serif text-xl">Coming soon</span>
                </div>
              );
            })}
          </div>
          <div className="md:col-span-4 md:col-start-9">
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              We are preparing our next in-person appearance. Stall photos and confirmed details will be shared here.
            </p>
            <dl className="mt-8 border-t border-[rgba(107,26,51,.2)]">
              <div className="flex gap-4 border-b border-[rgba(107,26,51,.14)] py-5">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-[#6B1A33]" aria-hidden="true" />
                <div>
                  <dt className="eyebrow">Location</dt>
                  <dd className="mt-1 font-serif text-xl">{stallInfo.location ?? 'To be shared'}</dd>
                </div>
              </div>
              <div className="flex gap-4 border-b border-[rgba(107,26,51,.14)] py-5">
                <CalendarDays className="mt-1 h-4 w-4 shrink-0 text-[#6B1A33]" aria-hidden="true" />
                <div>
                  <dt className="eyebrow">Date</dt>
                  <dd className="mt-1 font-serif text-xl">{stallInfo.date ?? 'To be shared'}</dd>
                </div>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
