import "./toast.scss";
import { useEffect } from "react";
import { CircleCheck } from "lucide-react";
import { useNoticeStore } from "../../lib/noticeStore";

const SHOW_FOR_MS = 6000;

// The notice store's message, at the bottom of the screen. The live region
// is always on the page, so screen readers announce each new message.
function Toast() {
  const notice = useNoticeStore((state) => state.notice);
  const id = useNoticeStore((state) => state.id);
  const clear = useNoticeStore((state) => state.clear);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(clear, SHOW_FOR_MS);
    return () => clearTimeout(timer);
  }, [notice, id, clear]);

  return (
    <div className="toast" role="status">
      {notice && (
        <p key={id}>
          <CircleCheck size={20} />
          <span>{notice}</span>
        </p>
      )}
    </div>
  );
}

export default Toast;
