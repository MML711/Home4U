import "./list.scss";
import { useLayoutEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import Card from "../card/Card";
import { entryOf, remember } from "../../lib/pageMemory";

// Listing cards in a grid; `empty` is shown instead when there are none.
// headingLevel: the cards' titles, as in Card. `place` names the list on
// its page: its size is remembered (the cards', or the empty message's),
// for its LoadingList next time.
function List({ posts, empty = null, headingLevel, place }) {
  const entry = entryOf(useLocation());
  const listRef = useRef(null);

  useLayoutEffect(() => {
    if (place) remember(entry, place, { count: posts.length, height: listRef.current?.offsetHeight ?? 0 });
  }, [entry, place, posts]);

  if (posts.length === 0) return empty && <div ref={listRef}>{empty}</div>;
  return (
    <div className="list" ref={listRef}>
      {posts.map((item) => (
        <Card key={item.id} item={item} headingLevel={headingLevel} />
      ))}
    </div>
  );
}

export default List;
