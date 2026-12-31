import "./wakeNotice.scss";
import { LoaderCircle } from "lucide-react";
import { useWakeStore } from "../../lib/wakeStore";

// While an API request has been waiting for a few seconds (a sleeping
// server waking up), says so at the top of the screen. The live region is
// always on the page, so screen readers announce it when it appears.
function WakeNotice() {
  const waking = useWakeStore((state) => state.slow > 0);

  return (
    <div className="wakeNotice" role="status">
      {waking && (
        <p>
          <LoaderCircle size={18} className="spinner" aria-hidden="true" />
          <span>The demo server is waking up; this can take up to a minute.</span>
        </p>
      )}
    </div>
  );
}

export default WakeNotice;
