import "./homePage.scss";
import { Suspense } from "react";
import { Await, Link, useLoaderData } from "react-router-dom";
import SearchBar from "../../components/searchBar/SearchBar";
import { formatPrice, plural, TYPE_LABELS } from "../../lib/format";

// Live numbers from the API; dashes while they load.
function Counts({ summary }) {
  const boxes = [
    { value: summary?.homes, label: "Homes listed" },
    { value: summary?.cities, label: "Cities" },
    { value: summary?.forRent, label: "Homes for rent" },
  ];
  return (
    <div className="boxes">
      {boxes.map(({ value, label }) => (
        <div className="box" key={label}>
          <span className="number">{value ?? "–"}</span>
          <span className="label">{label}</span>
        </div>
      ))}
    </div>
  );
}

function LatestCard({ post }) {
  return (
    <Link to={`/${post.id}`} className="latestCard">
      <img src={post.images[0]} alt="" />
      <div className="text">
        <div className="priceRow">
          <span className="price">{formatPrice(post.price, post.type)}</span>
          <span className={`tag ${post.type}`}>{TYPE_LABELS[post.type]}</span>
        </div>
        <h3>{post.title}</h3>
        <p>
          {post.city} · {plural(post.bedroom, "bedroom")}
        </p>
      </div>
    </Link>
  );
}

function HomePage() {
  const { summary, latest } = useLoaderData();

  return (
    <div className="homePage">
      <section className="hero">
        <div className="textContainer">
          <div className="wrapper">
            <h1 className="title">Find a place to call home</h1>
            <p>
              Browse flats and houses to rent or buy, see where each one is
              on the map, and message the owner directly. Listing your own
              place takes a few minutes.
            </p>
            <SearchBar />
            <Link to="/list" className="browseAll">
              Browse all homes <span aria-hidden="true">→</span>
            </Link>
            <Suspense fallback={<Counts />}>
              {/* Without the numbers the page still works: show nothing. */}
              <Await resolve={summary} errorElement={<></>}>
                {(res) => <Counts summary={res.data} />}
              </Await>
            </Suspense>
          </div>
        </div>
        <div className="imgContainer">
          <img src="/bg.png" alt="" />
        </div>
      </section>
      <section className="latest" aria-labelledby="latest-title">
        <div className="heading">
          <h2 id="latest-title">Latest listings</h2>
          <Link to="/list">See all homes</Link>
        </div>
        <Suspense fallback={<p>Loading...</p>}>
          <Await
            resolve={latest}
            errorElement={<p>Couldn&apos;t load the latest listings.</p>}
          >
            {(res) =>
              res.data.length > 0 ? (
                <div className="grid">
                  {res.data.map((post) => (
                    <LatestCard key={post.id} post={post} />
                  ))}
                </div>
              ) : (
                <p>No homes are listed yet.</p>
              )
            }
          </Await>
        </Suspense>
      </section>
    </div>
  );
}

export default HomePage;
