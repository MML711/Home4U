// "1 bedroom", "2 bedrooms".
export function plural(count, word) {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

const METRES_PER_MILE = 1609.344;
const FEET_PER_METRE = 3.28084;

// Distances are stored in metres and shown in US units: "330 ft" under a
// tenth of a mile, then "0.4 mi". null when not given.
export function distance(metres) {
  if (metres === null || metres === undefined) return null;
  const miles = metres / METRES_PER_MILE;
  if (miles < 0.1) return `${Math.round((metres * FEET_PER_METRE) / 10) * 10} ft`;
  return `${Number(miles.toFixed(1))} mi`;
}

// The listing form asks for miles; the API stores whole metres.
export const milesToMetres = (miles) => String(Math.round(Number(miles) * METRES_PER_MILE));
export const metresToMiles = (metres) =>
  metres === null || metres === undefined ? "" : Number((metres / METRES_PER_MILE).toFixed(2));

const dollars = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

// "$2,650".
export const formatAmount = (price) => dollars.format(price);

// "$925,000" for sale, "$2,650 / month" for rent.
export function formatPrice(price, type) {
  const amount = formatAmount(price);
  return type === "rent" ? `${amount} / month` : amount;
}

export const TYPE_LABELS = { buy: "For sale", rent: "For rent" };
