export const ItemType = {
  Flight: 'Flight',
  Hotel: 'Hotel',
  Transfer: 'Transfer',
  Tour: 'Tour',
  Insurance: 'Insurance',
  Cruise: 'Cruise',
  CarRental: 'CarRental',
  Other: 'Other',
} as const;

export type ItemType = (typeof ItemType)[keyof typeof ItemType];
