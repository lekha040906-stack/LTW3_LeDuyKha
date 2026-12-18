export const SIZE_EXTRA = {
  M: 0,
  L: 5000,
};

export const TOPPING_LIST = [
  { name: 'Trân châu đen', extra: 7000 },
  { name: 'Pudding trứng', extra: 8000 },
  { name: 'Thạch trái cây', extra: 7000 },
  { name: 'Kem phô mai (Macchiato)', extra: 10000 },
];

export function calculateToppingExtra(toppingsStr) {
  if (!toppingsStr) return 0;
  return toppingsStr
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .reduce((sum, key) => {
      const found = TOPPING_LIST.find((t) => t.name.toLowerCase() === key);
      return sum + (found ? found.extra : 0);
    }, 0);
}

export function calculateUnitPrice(basePrice, size = 'M', toppingsStr = '') {
  const sizeExtra = SIZE_EXTRA[size?.toUpperCase()] ?? 0;
  const toppingExtra = calculateToppingExtra(toppingsStr);
  return Number(basePrice || 0) + sizeExtra + toppingExtra;
}
