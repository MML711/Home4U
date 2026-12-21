import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Images, X } from "lucide-react";
import { photo } from "../../lib/photos";
import "./slider.scss";

// How many photos show beside the first one; the viewer has them all.
const SIDE_PHOTOS = 3;

// The copies each place loads. The page is at most 1120px wide inside its
// margins: the first photo takes two thirds of that, or all of it if it's
// the only one, and the photos beside it a third. Phones show the first.
const BIG = [800, 1200, 1600];
const BIG_SIZES = "(max-width: 738px) 100vw, (max-width: 1200px) 66vw, 740px";
const ONLY_SIZES = "(max-width: 1200px) 100vw, 1120px";
const SIDE = [400, 800];
const SIDE_SIZES = "(max-width: 1200px) 33vw, 370px";
const VIEWER = [1200, 2000];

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
    // The page behind doesn't scroll while the viewer covers it.
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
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
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [isOpen, count]);

  const side = images.slice(1, 1 + SIDE_PHOTOS);
  const hidden = count - 1 - side.length;

  return (
    <div className={side.length ? "slider" : "slider single"}>
      {isOpen && (
        <div
          className="fullSlider"
          ref={viewerRef}
          role="dialog"
          aria-modal="true"
          aria-label={`Photos of ${title}`}
        >
          {count > 1 && (
            <button type="button" className="arrow" onClick={() => step(-1)} aria-label="Previous photo">
              <ChevronLeft size={32} />
            </button>
          )}
          <div className="imgContainer">
            <img {...photo(images[imageIndex], VIEWER, "100vw")} alt={`Photo ${imageIndex + 1} of ${count}`} />
          </div>
          {count > 1 && (
            <button type="button" className="arrow" onClick={() => step(1)} aria-label="Next photo">
              <ChevronRight size={32} />
            </button>
          )}
          <button type="button" className="close" ref={closeRef} onClick={close} aria-label="Close photos">
            <X size={28} />
          </button>
          <p className="counter" aria-hidden="true">
            {imageIndex + 1} / {count}
          </p>
        </div>
      )}
      {/* Its name holds the "4 photos" it shows, so it can be asked for by voice. */}
      <button
        type="button"
        className="bigImage"
        onClick={(e) => open(0, e)}
        aria-label={count > 1 ? `Show all ${count} photos` : "Open the photo"}
      >
        <img {...photo(images[0], BIG, side.length ? BIG_SIZES : ONLY_SIZES)} alt="" />
        {count > 1 && (
          <span className="count" aria-hidden="true">
            <Images size={16} />
            {count} photos
          </span>
        )}
      </button>
      {side.length > 0 && (
        <div className="smallImages">
          {side.map((image, index) => (
            <button
              type="button"
              key={index}
              onClick={(e) => open(index + 1, e)}
              aria-label={`Open photo ${index + 2} of ${count}`}
            >
              <img {...photo(image, SIDE, SIDE_SIZES)} alt="" />
              {index === side.length - 1 && hidden > 0 && (
                <span className="more" aria-hidden="true">+{hidden}</span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default Slider;
