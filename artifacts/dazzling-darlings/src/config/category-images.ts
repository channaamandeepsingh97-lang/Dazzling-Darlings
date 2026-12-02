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
    productHandle: 'the-folded-studs',
    alt: 'Close-up of the folded studs from the Dazzling Darlings catalogue',
  },
  {
    label: 'Necklaces',
    handle: 'necklaces',
    placeholder: '/category-necklaces.svg',
    alt: 'Illustrated necklace placeholder in a warm editorial palette',
  },
  {
    label: 'Rings',
    handle: 'rings',
    placeholder: '/category-rings.svg',
    alt: 'Illustrated ring placeholder in a warm editorial palette',
  },
];
