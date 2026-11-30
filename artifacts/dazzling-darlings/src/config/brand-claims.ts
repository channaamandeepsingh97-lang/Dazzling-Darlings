// Public business claims. Nothing here is shown as fact until `confirmed` is true.
type Claim = { confirmed: boolean; value: string };
const todo = (): Claim => ({ confirmed: false, value: 'TODO_CONFIRM' });

export const brandClaims = {
  previewMode: true,
  baseMetal: todo(),
  platingType: todo(),
  platingThickness: todo(),
  waterResistance: todo(),
  hypoallergenic: todo(),
  warranty: todo(),
  careInstructions: todo(),
  shipping: {
    confirmed: false,
    freeShippingThreshold: null as number | null,
    codEnabled: false,
    returnsDays: null as number | null,
  },
  bundle: { confirmed: false, previewDiscountPercent: 10 },
};
