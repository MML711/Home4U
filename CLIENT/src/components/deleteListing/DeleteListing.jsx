import { useState } from "react";
import { flushSync } from "react-dom";
import ConfirmDialog from "../confirmDialog/ConfirmDialog";
import apiRequest, { errorMessage } from "../../lib/apiRequest";
import { useNoticeStore } from "../../lib/noticeStore";

// A Delete button for your own listing, which asks first. onDeleted runs
// once the listing is gone (also when it already was, e.g. deleted in
// another tab), after the question has closed. Other props go to the button.
function DeleteListing({ post, onDeleted, children, ...buttonProps }) {
  const [isAsking, setIsAsking] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");
  const showNotice = useNoticeStore((state) => state.show);

  const ask = () => {
    setError("");
    setIsAsking(true);
  };

  const deleteListing = async () => {
    setError("");
    setIsDeleting(true);
    try {
      await apiRequest.delete("/posts/" + post.id);
    } catch (err) {
      if (err.response?.status !== 404) {
        setError(errorMessage(err, "Couldn't delete this listing. Please try again."));
        setIsDeleting(false);
        return;
      }
    }
    // Closed at once, so the keyboard is back on the page for onDeleted.
    flushSync(() => {
      setIsDeleting(false);
      setIsAsking(false);
    });
    showNotice(`“${post.title}” was deleted.`);
    onDeleted();
  };

  return (
    <>
      <button type="button" {...buttonProps} onClick={ask} aria-haspopup="dialog">
        {children}
      </button>
      {isAsking && (
        <ConfirmDialog
          title="Delete this listing?"
          confirmLabel="Delete listing"
          busyLabel="Deleting..."
          busy={isDeleting}
          error={error}
          onConfirm={deleteListing}
          onCancel={() => setIsAsking(false)}
        >
          <p>
            &ldquo;{post.title}&rdquo; will be taken down and removed from
            everyone&apos;s saved homes. This can&apos;t be undone.
          </p>
        </ConfirmDialog>
      )}
    </>
  );
}

export default DeleteListing;
