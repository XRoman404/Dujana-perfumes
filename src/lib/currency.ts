export function formatPKR(amount: number) {
  return `PKR ${amount.toLocaleString("en-PK")}`;
}

export interface SizePrice {
  label: string;
  price: number;
}

export function getSizePrices(prices: Record<string, number>): SizePrice[] {
  return Object.entries(prices)
    .filter(([label, price]) => label.trim() && Number.isFinite(price) && price > 0)
    .map(([label, price]) => ({ label, price }))
    .sort((left, right) => {
      const leftSize = Number(left.label.match(/\d+(?:\.\d+)?/)?.[0] ?? Infinity);
      const rightSize = Number(right.label.match(/\d+(?:\.\d+)?/)?.[0] ?? Infinity);
      return leftSize - rightSize || left.label.localeCompare(right.label);
    });
}
