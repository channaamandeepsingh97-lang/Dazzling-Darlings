export type Article = { slug: string; title: string; dek: string; kicker: string; kind: string; finish: string; body: string[] };

export const articles: Article[] = [
  {
    slug: 'the-rule-of-three',
    kicker: 'Styling',
    title: 'The rule of three',
    dek: 'Why a stack of three pieces reads as intention rather than accident.',
    kind: 'hoops',
    finish: 'Gold tone',
    body: [
      'Two pieces can look like a coincidence. Three begin to look like a decision. It is the oldest trick in composition, borrowed from painters and florists, and it works just as well at the earlobe or the wrist.',
      'Start with an anchor: the piece you would wear alone. Add a second that repeats one quality of the first, a shape, a finish, a scale, and a third that quietly disagrees. A sculptural hoop, a fine stud, and a single pearl drop. A chain, a pendant, and something with texture.',
      'Mixing gold and silver tones is not a mistake when it is done on purpose. Let one finish lead and the other punctuate. The Stack Studio exists precisely for this kind of trial, so you can see a trio together before committing to any of it.',
    ],
  },
  {
    slug: 'pearls-after-dark',
    kicker: 'Notes',
    title: 'Pearls, after dark',
    dek: 'Taking the most traditional of materials somewhere less expected.',
    kind: 'pearl',
    finish: 'Silver tone',
    body: [
      'Pearl-inspired details carry a sense of tradition: treasured keepsakes, old portraits, little boxes opened on special days. That association is exactly what makes them interesting against a black knit or a crisp white shirt.',
      'Wear a single strand close to the collarbone with nothing else. Or let a pearl drop hang from a plain hoop, worn with your hair pulled back. The point is contrast: something old-world against something unfussy.',
      'We are still building our pearl edit. Pieces shown in this preview are illustrative studies, not final inventory.',
    ],
  },
  {
    slug: 'a-gift-that-fits',
    kicker: 'Gifting',
    title: 'A gift that fits',
    dek: 'Choosing jewellery for someone else, without guessing a ring size.',
    kind: 'necklace',
    finish: 'Gold tone',
    body: [
      'Earrings and necklaces are the generous choice when you are unsure of size. Studs suit almost every wardrobe; a fine pendant can be worn daily without announcing itself.',
      'Think about how she actually dresses on a Tuesday, not only on a special occasion. The piece that gets worn is worth more than the piece that gets kept.',
      'Gift wrapping and personal notes are on our list. We will share details here once they are confirmed rather than promise them early.',
    ],
  },
  {
    slug: 'notes-on-care',
    kicker: 'Care',
    title: 'Notes on keeping things lovely',
    dek: 'General habits for fashion jewellery, while our specific guidance is finalised.',
    kind: 'ring',
    finish: 'Silver tone',
    body: [
      'Most fashion jewellery lasts longer with a few gentle habits: put it on last, after perfume and lotion, and take it off first. Store pieces separately so they do not scratch one another.',
      'Product-specific guidance, including materials and finish details, will be published on our Care page once confirmed by the atelier. Until then, please treat these as general notes rather than product promises.',
    ],
  },
];
