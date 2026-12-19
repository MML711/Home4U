import "./searchBar.scss"
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { listUrl } from "../../lib/search";

const types = [
  { value: "buy", label: "Buy" },
  { value: "rent", label: "Rent" },
];

function SearchBar() {
  // "" = both. Pressing the chosen type again clears it.
  const [type, setType] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.target));
    navigate(listUrl({ type, ...fields }));
  };

  return (
    <div className="searchBar">
      <div className="type" role="group" aria-label="Buy or rent">
        {types.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={type === value}
            onClick={() => setType((prev) => (prev === value ? "" : value))}
            className={type === value ? "active" : ""}
          >
            {label}
          </button>
        ))}
      </div>
      <form onSubmit={handleSubmit}>
        <input type="text" name="city" placeholder="City" aria-label="City" />
        <input
          type="number"
          name="minPrice"
          min={0}
          max={100000000}
          placeholder="Min Price"
          aria-label="Minimum price"
        />
        <input
          type="number"
          name="maxPrice"
          min={0}
          max={100000000}
          placeholder="Max Price"
          aria-label="Maximum price"
        />
        <button type="submit" aria-label="Search">
          <img src="/search.png" alt="" />
        </button>
      </form>
    </div>
  );
}

export default SearchBar;
