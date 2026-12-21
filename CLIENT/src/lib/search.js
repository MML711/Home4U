// The list page's address for a search, with only the filters that were
// set: an empty field or "any" means no filter.
export function listUrl(filters) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    const text = String(value ?? "").trim();
    if (text !== "" && text !== "any") params.set(key, text);
  }
  const query = params.toString();
  return query ? `/list?${query}` : "/list";
}
