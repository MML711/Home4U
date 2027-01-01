import "./uploadWidget.scss";
import { useEffect, useRef, useState } from "react";
import { ImagePlus } from "lucide-react";
import apiRequest, { errorMessage } from "../../lib/apiRequest";

// A button that opens Cloudinary's upload widget and calls onUpload with
// the link of each uploaded photo. The Cloudinary account comes from the
// API, which also signs each upload, so only signed-in users can upload.
// options: the widget's own settings (folder, multiple, ...).
// onUnavailable: called if this site has photo uploads turned off.
function UploadWidget({ options, onUpload, onUnavailable, label = "Upload photos", disabled = false }) {
  // Cloudinary's widget script is loaded once per page, on first use.
  const [loaded, setLoaded] = useState(() => Boolean(window.cloudinary));
  const [account, setAccount] = useState(null);
  const [error, setError] = useState("");
  // Photo uploads are turned off on this site, on purpose.
  const [off, setOff] = useState(false);
  const widgetRef = useRef(null);
  // The widget keeps the callback it was created with; this one is current.
  const onUploadRef = useRef(onUpload);
  const onUnavailableRef = useRef(onUnavailable);

  useEffect(() => {
    onUploadRef.current = onUpload;
    onUnavailableRef.current = onUnavailable;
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

  useEffect(() => {
    let current = true;
    apiRequest.get("/uploads/config").then(
      (res) => current && setAccount(res.data),
      (err) => {
        if (!current) return;
        // 503: the API has no Cloudinary account, so uploads are off on purpose.
        if (err.response?.status === 503) {
          setOff(true);
          onUnavailableRef.current?.();
        } else {
          setError(errorMessage(err, "Photo uploads aren't available right now."));
        }
      }
    );
    return () => {
      current = false;
    };
  }, []);

  // The widget is created on the first click and reused after that.
  useEffect(() => () => widgetRef.current?.destroy?.(), []);

  // The widget asks for a signature before each upload; the API checks
  // what it's asked to sign and signs it.
  const sign = (callback, paramsToSign) => {
    apiRequest.post("/uploads/signature", { paramsToSign }).then(
      (res) => callback(res.data.signature),
      (err) => {
        widgetRef.current?.close();
        setError(errorMessage(err, "Couldn't upload the photo. Please try again."));
      }
    );
  };

  const openWidget = () => {
    setError("");
    if (!widgetRef.current) {
      const { cloudName, apiKey, uploadPreset } = account;
      widgetRef.current = window.cloudinary.createUploadWidget(
        { ...options, cloudName, apiKey, uploadPreset, uploadSignature: sign },
        (err, result) => {
          if (!err && result?.event === "success") {
            onUploadRef.current(result.info.secure_url);
          }
        }
      );
    }
    widgetRef.current.open();
  };

  const settled = off || (loaded && (account || error));
  return (
    <div className="uploadWidget">
      <button
        type="button"
        className="uploadButton"
        onClick={openWidget}
        disabled={!loaded || !account || disabled}
      >
        <ImagePlus size={18} />
        {settled ? label : "Loading..."}
      </button>
      {off && <p className="note">Photo uploads are turned off on this site.</p>}
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  );
}

export default UploadWidget;
