const formatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export const formatPrice = (amount: number): string => formatter.format(amount);

export const formatDiscount = (percent: number): string => `${Math.round(percent)}% off`;
