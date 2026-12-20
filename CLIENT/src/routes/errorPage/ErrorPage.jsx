import "./errorPage.scss";
import { isRouteErrorResponse, Link, useRouteError } from "react-router-dom";
import { CloudOff, MapPinOff, TriangleAlert } from "lucide-react";

export function NotFound() {
  return (
    <div className="errorPage">
      <span className="icon">
        <MapPinOff size={28} />
      </span>
      <h1>Page not found</h1>
      <p>
        The page or listing you&apos;re looking for doesn&apos;t exist. It may
        have been removed, or the link may be wrong.
      </p>
      <div className="actions">
        <Link to="/list" className="primary">Browse homes</Link>
        <Link to="/">Go to the home page</Link>
      </div>
    </div>
  );
}

// Shown when a page can't load or crashes.
function ErrorPage() {
  const error = useRouteError();
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFound />;

  // A request that got no answer at all: the API is down or the visitor is offline.
  const noAnswer = error?.isAxiosError && !error.response;

  return (
    <div className="errorPage">
      <span className="icon">
        {noAnswer ? <CloudOff size={28} /> : <TriangleAlert size={28} />}
      </span>
      <h1>Something went wrong</h1>
      <p>
        {noAnswer
          ? "We can't reach the server right now. Check your connection, then try again."
          : "This page couldn't be loaded. Please try again in a moment."}
      </p>
      <div className="actions">
        <button className="primary" onClick={() => window.location.reload()}>
          Try again
        </button>
        <Link to="/">Go to the home page</Link>
      </div>
    </div>
  );
}

export default ErrorPage;
