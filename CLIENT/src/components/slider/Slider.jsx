import { useEffect, useRef, useState } from "react";
import "./slider.scss";

// A listing's photos, and a full-screen viewer. In the viewer the arrow
// keys change photo, Escape closes it, and Tab stays inside it.
function Slider({ images, title }) {
  const [imageIndex, setImageIndex] = useState(null);
  const isOpen = imageIndex !== null;
  const count = images.length;
  const viewerRef = useRef(null);
  const closeRef = useRef(null);
  // The photo that opened the viewer gets the focus back when it closes.
  const openerRef = useRef(null);

  const open = (index, e) => {
    openerRef.current = e.currentTarget;
    setImageIndex(index);
  };
  const close = () => {
    setImageIndex(null);
    openerRef.current?.focus();
  };
  const step = (by) => setImageIndex((i) => (i + by + count) % count);

  useEffect(() => {
    if (!isOpen) return;
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") {
        setImageIndex(null);
        openerRef.current?.focus();
      } else if (e.key === "ArrowLeft") {
        setImageIndex((i) => (i - 1 + count) % count);
      } else if (e.key === "ArrowRight") {
        setImageIndex((i) => (i + 1) % count);
      } else if (e.key === "Tab") {
        const buttons = [...viewerRef.current.querySelectorAll("button")];
        const at = buttons.indexOf(document.activeElement);
        const next = (at + (e.shiftKey ? -1 : 1) + buttons.length) % buttons.length;
        e.preventDefault();
        buttons[next].focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen, count]);

  return (
    <div className="slider">
      {isOpen && (
        <div
          className="fullSlider"
          ref={viewerRef}
          role="dialog"
          aria-modal="true"
          aria-label={`Photos of ${title}`}
        >
          <button type="button" className="arrow" onClick={() => step(-1)} aria-label="Previous photo">
            <img src="/arrow.png" alt="" />
          </button>
          <div className="imgContainer">
            <img src={images[imageIndex]} alt={`Photo ${imageIndex + 1} of ${count}`} />
          </div>
          <button type="button" className="arrow" onClick={() => step(1)} aria-label="Next photo">
            <img src="/arrow.png" className="right" alt="" />
          </button>
          <button type="button" className="close" ref={closeRef} onClick={close} aria-label="Close photos">
            ×
          </button>
        </div>
      )}
      <button type="button" className="bigImage" onClick={(e) => open(0, e)} aria-label={`Open photo 1 of ${count}`}>
        <img src={images[0]} alt="" />
      </button>
      <div className="smallImages">
        {images.slice(1).map((image, index) => (
          <button
            type="button"
            key={index}
            onClick={(e) => open(index + 1, e)}
            aria-label={`Open photo ${index + 2} of ${count}`}
          >
            <img src={image} alt="" />
          </button>
        ))}
      </div>
    </div>
  );
}

export default Slider;
