import "./homePage.scss";
import { Suspense } from "react";
import { Await, Link, useLoaderData } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import SearchBar from "../../components/searchBar/SearchBar";
import List from "../../components/list/List";
import LoadingList from "../../components/list/LoadingList";

// Live numbers from the API; dashes while they load.
function Counts({ summary }) {
  const boxes = [
    { value: summary?.homes, label: "homes listed" },
    { value: summary?.cities, label: "areas" },
    { value: summary?.forRent, label: "for rent" },
  ];
  return (
    <ul className="boxes">
      {boxes.map(({ value, label }) => (
        <li className="box" key={label}>
          <span className="number">{value ?? "–"}</span> <span className="label">{label}</span>
        </li>
      ))}
    </ul>
  );
}

function HomePage() {
  const { summary, latest } = useLoaderData();

  return (
    <div className="homePage">
      <section className="hero">
        <h1 className="title">Find a place to call home</h1>
        <p>
          Browse apartments and houses to rent or buy in New York, see where
          each one is on the map, and message the owner directly. Listing
          your own place takes a few minutes.
        </p>
        <div className="imgContainer">
          {/* The first thing on the page: asked for first. */}
          <img src="/hero.jpg" alt="" width={1800} height={700} fetchpriority="high" />
        </div>
        <SearchBar />
        <div className="stats">
          <Suspense fallback={<Counts />}>
            {/* Without the numbers the page still works: show nothing. */}
            <Await resolve={summary} errorElement={<></>}>
              {(res) => <Counts summary={res.data} />}
            </Await>
          </Suspense>
          <Link to="/list" className="browseAll">
            Browse all homes <ArrowRight size={16} strokeWidth={2.4} />
          </Link>
        </div>
      </section>
      <section className="latest" aria-labelledby="latest-title">
        <div className="wrapper">
          <div className="heading">
            <h2 id="latest-title">Latest listings</h2>
            <Link to="/list">
              See all homes <ArrowRight size={16} strokeWidth={2.4} />
            </Link>
          </div>
          <Suspense fallback={<LoadingList place="latest" count={4} label="Loading the latest listings…" />}>
            <Await
              resolve={latest}
              errorElement={<p>Couldn&apos;t load the latest listings.</p>}
            >
              {(res) => (
                <List
                  posts={res.data}
                  place="latest"
                  headingLevel={3}
                  empty={<p>No homes are listed yet.</p>}
                />
              )}
            </Await>
          </Suspense>
        </div>
      </section>
    </div>
  );
}

export default HomePage;
