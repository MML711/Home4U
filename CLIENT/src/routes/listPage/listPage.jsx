import "./listPage.scss";
import Filter from "../../components/filter/Filter";
import List from "../../components/list/List";
import LoadingList from "../../components/list/LoadingList";
import Map from "../../components/map/Map";
import { Await, Link, useLoaderData, useLocation, useSearchParams } from "react-router-dom";
import { Suspense, useRef } from "react";
import { plural } from "../../lib/format";
import { useKeptScroll } from "../../lib/useKeptScroll";

// "6 homes in New York", "No homes match your search", "11 homes".
// The city is written as the listings have it ("new york" finds "New York").
function heading(posts, city, filtered) {
  if (!posts) return city ? `Homes in ${city}` : "Homes";
  const count = posts.length ? plural(posts.length, "home") : "No homes";
  if (city) return `${count} in ${posts[0]?.city ?? city}`;
  return filtered ? `${count} match your search` : count;
}

function ListPage() {
  const data = useLoaderData();
  const { search } = useLocation();
  const [searchParams] = useSearchParams();
  const city = searchParams.get("city");
  const filtered = searchParams.toString() !== "";
  // Beside the map the list scrolls by itself.
  const listRef = useRef(null);
  useKeptScroll(listRef);

  const title = (posts) => (
    <div className="resultsHeading">
      <h1>{heading(posts, city, filtered)}</h1>
      {filtered && <Link to="/list">Clear filters</Link>}
    </div>
  );

  return (
    <div className="listPage">
      <div className="listContainer" ref={listRef}>
        <div className="wrapper">
          <Suspense fallback={title(null)}>
            <Await resolve={data.postResponse} errorElement={title(null)}>
              {(res) => title(res.data)}
            </Await>
          </Suspense>
          <Filter key={search} />
          <Suspense fallback={<LoadingList place="results" />}>
            <Await
              resolve={data.postResponse}
              errorElement={<p className="status error" role="alert">Couldn&apos;t load the homes. Please try again in a moment.</p>}
            >
              {(res) => (
                <List
                  posts={res.data}
                  place="results"
                  empty={
                    <div className="empty">
                      <p>Nothing matches this search. Try fewer filters, or another area.</p>
                      <Link to="/list">Browse all homes</Link>
                    </div>
                  }
                />
              )}
            </Await>
          </Suspense>
        </div>
      </div>
      <div className="mapContainer">
        {/* The list says when loading fails; the map just stays empty. */}
        <Suspense fallback={null}>
            <Await resolve={data.postResponse} errorElement={<></>}>
                {(res) => <Map items={res.data} />}
            </Await>
        </Suspense>
      </div>
    </div>
  );
}

export default ListPage;
