// "1 bedroom", "2 bedrooms".
export function plural(count, word) {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

// Metres as "450 m" or "1.2 km"; null when not given.
export function distance(metres) {
  if (metres === null || metres === undefined) return null;
  return metres < 1000 ? `${metres} m` : `${Number((metres / 1000).toFixed(1))} km`;
}
