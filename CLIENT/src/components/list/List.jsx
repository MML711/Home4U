import "./list.scss";
import Card from "../card/Card";

// Listing cards; `empty` is shown instead when there are none.
function List({posts, empty = null}) {
  if (posts.length === 0) return empty;
  return (
    <div className="list">
      {posts.map((item) => (
        <Card key={item.id} item={item} />
      ))}
    </div>
  );
}

export default List;
