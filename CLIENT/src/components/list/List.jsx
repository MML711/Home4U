import "./list.scss";
import Card from "../card/Card";

// Listing cards in a grid; `empty` is shown instead when there are none.
// headingLevel: the cards' titles, as in Card.
function List({ posts, empty = null, headingLevel }) {
  if (posts.length === 0) return empty;
  return (
    <div className="list">
      {posts.map((item) => (
        <Card key={item.id} item={item} headingLevel={headingLevel} />
      ))}
    </div>
  );
}

export default List;
