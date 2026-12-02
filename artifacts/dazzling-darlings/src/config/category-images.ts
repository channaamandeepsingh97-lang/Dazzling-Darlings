export type CategoryImageChoice = {
  label: string;
  handle: string;
  productHandle?: string;
  imageId?: string;
  placeholder?: string;
  alt: string;
};

/** Replace a catalogue id or placeholder path here when the owner supplies new photography. */
export const categoryImageChoices: CategoryImageChoice[] = [
  {
    label: 'Earrings',
    handle: 'earrings',
    placeholder: '/category-earrings.svg',
    alt: 'Gold illustrated earrings on a warm ivory background',
  },
  {
    label: 'Necklaces',
    handle: 'necklaces',
    placeholder: '/category-necklaces.svg',
    alt: 'Illustrated necklace in a warm editorial palette',
  },
  {
    label: 'Rings',
    handle: 'rings',
    placeholder: '/category-rings.svg',
    alt: 'Illustrated ring in a warm editorial palette',
  },
  {
    label: 'Bracelets',
    handle: 'bracelets',
    placeholder: '/category-bracelets.svg',
    alt: 'Illustrated gold bracelet in a warm editorial palette',
  },
];
