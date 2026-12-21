import { useLayoutEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import { entryOf, recall, remember } from "./pageMemory";

// For a part of a page that scrolls by itself (the list beside the map),
// which React Router's ScrollRestoration leaves alone: Back (or reloading)
// puts it where it was; a new search starts it at the top, as a new page.
export function useKeptScroll(ref) {
  const location = useLocation();
  const entry = entryOf(location);
  const navigationType = useNavigationType();

  useLayoutEffect(() => {
    const element = ref.current;
    element.scrollTop = navigationType === "POP" ? recall(entry, "scroll") ?? 0 : 0;

    // Read as it scrolls: once the page is gone, it would say 0.
    let top = element.scrollTop;
    let timer;
    const onScroll = () => {
      top = element.scrollTop;
      clearTimeout(timer);
      timer = setTimeout(() => remember(entry, "scroll", top), 150);
    };
    element.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      element.removeEventListener("scroll", onScroll);
      clearTimeout(timer);
      remember(entry, "scroll", top);
    };
  }, [ref, entry, navigationType]);
}
