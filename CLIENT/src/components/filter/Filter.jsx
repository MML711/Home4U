import "./filter.scss";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import { listUrl } from "../../lib/search";

// The search form on the list page. Its fields start from the address, and
// the list page gives it a new key when the address changes, so they reset.
function Filter() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const current = (key) => searchParams.get(key) ?? "";

  const handleSubmit = (e) => {
    e.preventDefault();
    navigate(listUrl(Object.fromEntries(new FormData(e.target))));
  };

  return (
    <div className="filter">
      <form onSubmit={handleSubmit} role="search" aria-label="Filter homes">
        <div className="top">
          <div className="item">
            <label htmlFor="city">Location</label>
            <input
              type="text"
              id="city"
              name="city"
              placeholder="City or borough"
              defaultValue={current("city")}
            />
          </div>
        </div>
        <div className="bottom">
          <div className="item type">
            <label htmlFor="type">Type</label>
            <select name="type" id="type" defaultValue={current("type")}>
              <option value="">Any</option>
              <option value="buy">For sale</option>
              <option value="rent">For rent</option>
            </select>
          </div>
          <div className="item property">
            <label htmlFor="property">Property</label>
            <select name="property" id="property" defaultValue={current("property")}>
              <option value="">Any</option>
              <option value="apartment">Apartment</option>
              <option value="house">House</option>
              <option value="condo">Condo</option>
              <option value="land">Land</option>
            </select>
          </div>
          <div className="item">
            <label htmlFor="minPrice">Min price</label>
            <input
              type="number"
              id="minPrice"
              name="minPrice"
              min={0}
              max={100000000}
              placeholder="Any"
              defaultValue={current("minPrice")}
            />
          </div>
          <div className="item">
            <label htmlFor="maxPrice">Max price</label>
            <input
              type="number"
              id="maxPrice"
              name="maxPrice"
              min={0}
              max={100000000}
              placeholder="Any"
              defaultValue={current("maxPrice")}
            />
          </div>
          <div className="item bedrooms">
            <label htmlFor="bedroom">Bedrooms</label>
            <select name="bedroom" id="bedroom" defaultValue={current("bedroom")}>
              <option value="">Any</option>
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>{n}+</option>
              ))}
            </select>
          </div>
          <button type="submit">
            <Search size={18} strokeWidth={2.6} />
            Search
          </button>
        </div>
      </form>
    </div>
  );
}

export default Filter;
