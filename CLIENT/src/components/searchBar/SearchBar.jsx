import "./searchBar.scss";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { listUrl } from "../../lib/search";

const types = [
  { value: "buy", label: "Buy" },
  { value: "rent", label: "Rent" },
];

// The home page's search: buy or rent, where, and a price range. Every
// field is optional; an empty search lists every home.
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
    <form className="searchBar" onSubmit={handleSubmit} role="search" aria-label="Search homes">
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
      <div className="field city">
        <label htmlFor="search-city">Location</label>
        <input id="search-city" type="text" name="city" placeholder="City or borough" />
      </div>
      <div className="field">
        <label htmlFor="search-min">Min price</label>
        <input id="search-min" type="number" name="minPrice" min={0} max={100000000} placeholder="Any" />
      </div>
      <div className="field">
        <label htmlFor="search-max">Max price</label>
        <input id="search-max" type="number" name="maxPrice" min={0} max={100000000} placeholder="Any" />
      </div>
      <button type="submit" className="submit">
        <Search size={18} strokeWidth={2.6} />
        Search
      </button>
    </form>
  );
}

export default SearchBar;
