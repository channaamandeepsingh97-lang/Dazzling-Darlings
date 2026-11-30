const base = import.meta.env.BASE_URL.replace(/\/$/, '');

/** The single owner-uploaded photograph. Mapped only to this handle. */
export const FOLDED_STUDS = {
  handle: 'the-folded-studs',
  avif: `${base}/api/media/folded-gold-earrings.avif`,
  webp: `${base}/api/media/folded-gold-earrings.webp`,
  width: 819,
  height: 1024,
  alt: 'Close-up of an ear wearing a gold-tone sculptural folded stud earring',
};

export const hasPhoto = (handle: string) => handle === FOLDED_STUDS.handle;
