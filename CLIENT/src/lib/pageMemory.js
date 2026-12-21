// What a page looked like, by history entry (React Router's location.key),
// so that Back shows it as it was while its lists load again: how big each
// list was, and how far a part that scrolls by itself was scrolled. Kept in
// this tab's session storage, for the most recent pages.
const STORAGE_KEY = "home4u:pages";
const MAX_PAGES = 50;

function load() {
  try {
    return new Map(JSON.parse(sessionStorage.getItem(STORAGE_KEY)) ?? []);
  } catch {
    return new Map();
  }
}

const pages = load();

// A history entry: its key, and its address too, as the first page opened
// in a tab always has the key "default".
export function entryOf({ key, pathname, search }) {
  return `${key} ${pathname}${search}`;
}

export function recall(entry, what) {
  return pages.get(entry)?.[what];
}

export function remember(entry, what, value) {
  const page = { ...pages.get(entry), [what]: value };
  // The most recent page goes last, and the oldest is forgotten first.
  pages.delete(entry);
  pages.set(entry, page);
  if (pages.size > MAX_PAGES) pages.delete(pages.keys().next().value);
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify([...pages]));
  } catch {
    // Storage full or blocked: Back still works, from the top.
  }
}
