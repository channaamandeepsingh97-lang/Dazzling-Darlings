export type StallEvent = {
  id: string;
  startDate: string;
  dateLabel: string;
  title: string;
  venue: string;
  city: string;
  image: string;
  alt: string;
};

export const stallEvents: StallEvent[] = [
  {
    id: 'diwali-carnival-2026',
    startDate: '2026-11-02',
    dateLabel: '2–6 November 2026',
    title: 'Diwali Carnival',
    venue: 'Max Hospital',
    city: 'Dehradun',
    image: '/stall-events/diwali-carnival-2026.webp',
    alt: 'Dazzling Darlings jewellery stall at the Diwali Carnival at Max Hospital, Dehradun',
  },
  {
    id: 'halloween-fest-2026',
    startDate: '2026-10-31',
    dateLabel: '31 October 2026',
    title: 'Halloween Fest',
    venue: 'Punnya The Experiential School',
    city: 'Dehradun',
    image: '/stall-events/halloween-fest-2026.webp',
    alt: 'Dazzling Darlings jewellery stall at Halloween Fest in Dehradun',
  },
];
