import "./confirmDialog.scss";
import { useId, useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";

// A question to answer before something happens, in the browser's own modal
// dialog: the rest of the page can't be reached, and Escape cancels. It
// opens on Cancel, the safe answer, and gives the keyboard back to the
// button that opened it. While the answer is carried out (busy) it stays
// open and its buttons do nothing.
function ConfirmDialog({ title, children, confirmLabel, busyLabel, busy, error, onConfirm, onCancel }) {
  const dialogRef = useRef(null);
  const cancelRef = useRef(null);
  const titleId = useId();
  const textId = useId();

  // A layout effect, so it closes while the dialog is still on the page.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    const opener = document.activeElement;
    dialog.showModal();
    cancelRef.current.focus();
    return () => {
      dialog.close();
      if (opener?.isConnected) opener.focus();
    };
  }, []);

  const cancel = () => {
    if (!busy) onCancel();
  };
  const confirm = () => {
    if (!busy) onConfirm();
  };

  return createPortal(
    <dialog
      ref={dialogRef}
      className="confirmDialog"
      aria-labelledby={titleId}
      aria-describedby={textId}
      onCancel={(e) => {
        e.preventDefault();
        cancel();
      }}
      // The browser can still close it (Escape pressed twice): keep the
      // page's state in step. (In development React opens it twice, and the
      // first close arrives once it's open again.)
      onClose={() => {
        if (!dialogRef.current?.open) onCancel();
      }}
    >
      <h2 id={titleId}>{title}</h2>
      <div id={textId} className="text">
        {children}
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="buttons">
        <button type="button" ref={cancelRef} className="cancel" onClick={cancel} aria-disabled={busy}>
          Cancel
        </button>
        <button type="button" className="confirm" onClick={confirm} aria-disabled={busy}>
          {busy ? busyLabel : confirmLabel}
        </button>
      </div>
    </dialog>,
    document.body
  );
}

export default ConfirmDialog;
