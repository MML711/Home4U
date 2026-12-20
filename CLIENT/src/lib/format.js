// "1 bedroom", "2 bedrooms".
export function plural(count, word) {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

// Metres as "450 m" or "1.2 km"; null when not given.
export function distance(metres) {
  if (metres === null || metres === undefined) return null;
  return metres < 1000 ? `${metres} m` : `${Number((metres / 1000).toFixed(1))} km`;
}

const dollars = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

// "$925,000" for sale, "$2,650 / month" for rent.
export function formatPrice(price, type) {
  const amount = dollars.format(price);
  return type === "rent" ? `${amount} / month` : amount;
}

export const TYPE_LABELS = { buy: "For sale", rent: "For rent" };
