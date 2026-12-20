import "./uploadWidget.scss";
import { useEffect, useRef, useState } from "react";

// A button that opens Cloudinary's upload widget and calls onUpload with
// the link of each uploaded photo.
function UploadWidget({ config, onUpload, label = "Upload photos", disabled = false }) {
  // Cloudinary's widget script is loaded once per page, on first use.
  const [loaded, setLoaded] = useState(() => Boolean(window.cloudinary));
  const widgetRef = useRef(null);
  // The widget keeps the callback it was created with; this one is current.
  const onUploadRef = useRef(onUpload);

  useEffect(() => {
    onUploadRef.current = onUpload;
  });

  useEffect(() => {
    if (loaded) return;
    let script = document.getElementById("uw");
    if (!script) {
      script = document.createElement("script");
      script.setAttribute("async", "");
      script.setAttribute("id", "uw");
      script.src = "https://upload-widget.cloudinary.com/global/all.js";
      document.body.appendChild(script);
    }
    const onLoad = () => setLoaded(true);
    script.addEventListener("load", onLoad);
    return () => script.removeEventListener("load", onLoad);
  }, [loaded]);

  // The widget is created on the first click and reused after that.
  useEffect(() => () => widgetRef.current?.destroy?.(), []);

  const openWidget = () => {
    if (!widgetRef.current) {
      widgetRef.current = window.cloudinary.createUploadWidget(config, (error, result) => {
        if (!error && result?.event === "success") {
          onUploadRef.current(result.info.secure_url);
        }
      });
    }
    widgetRef.current.open();
  };

  return (
    <button
      type="button"
      className="uploadButton"
      onClick={openWidget}
      disabled={!loaded || disabled}
    >
      {loaded ? label : "Loading..."}
    </button>
  );
}

export default UploadWidget;
