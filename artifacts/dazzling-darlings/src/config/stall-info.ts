export type StallPhoto = {
  src: string;
  alt: string;
};

export const stallInfo: {
  photos: StallPhoto[];
  location: string | null;
  date: string | null;
} = {
  photos: [],
  location: null,
  date: null,
};
